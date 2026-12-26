#!/usr/bin/env python3
"""Batch-generate 24 kHz mono MP3 narration clips using Mithi v2 Flash (Anirban, en)."""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf

SAMPLE_RATE = 24000
SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9\"'])")


def split_sentences(paragraph: str) -> list[str]:
    cleaned = re.sub(r"\s+", " ", paragraph.strip())
    if not cleaned:
        return []
    parts = [p.strip() for p in SENTENCE_SPLIT_RE.split(cleaned) if p.strip()]
    return parts if parts else [cleaned]


def pause_ms_for_sentence(sentence: str) -> int:
    if sentence.endswith("?"):
        return 320
    if sentence.endswith("!"):
        return 260
    return 220


def synthesize_with_pauses(tts, text: str, lang: str, voice: str) -> np.ndarray:
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    if not paragraphs:
        return np.zeros(0, dtype=np.float32)

    chunks: list[np.ndarray] = []
    for p_idx, paragraph in enumerate(paragraphs):
        sentences = split_sentences(paragraph)
        for s_idx, sentence in enumerate(sentences):
            audio = tts.synthesize(sentence, lang=lang, voice=voice)
            arr = np.asarray(audio, dtype=np.float32).reshape(-1)
            chunks.append(arr)
            if s_idx < len(sentences) - 1:
                pause_samples = int(
                    SAMPLE_RATE * (pause_ms_for_sentence(sentence) / 1000.0)
                )
                chunks.append(np.zeros(pause_samples, dtype=np.float32))
        if p_idx < len(paragraphs) - 1:
            # Conceptual transition pause between paragraphs
            chunks.append(np.zeros(int(SAMPLE_RATE * 0.42), dtype=np.float32))

    return np.concatenate(chunks) if chunks else np.zeros(0, dtype=np.float32)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate 82 Mithi v2 Flash Anirban MP3 clips (2 per algorithm)."
    )
    parser.add_argument("--catalog", required=True, help="Path to narration-catalog.json")
    parser.add_argument("--public-dir", required=True, help="Path to Next.js public/ directory")
    parser.add_argument("--manifest", required=True, help="Path to output audio-manifest.json")
    parser.add_argument(
        "--wav-staging-dir",
        default="/tmp/mithi-wav-staging",
        help="Temporary directory for intermediate 24 kHz mono WAVs",
    )
    parser.add_argument(
        "--model-dir",
        default="/mnt/c/Users/prabh/mithi-test/mithi-v2-flash",
        help="Path to mithi-v2-flash model directory",
    )
    parser.add_argument("--voice", default="anirban", help="Mithi voice name")
    parser.add_argument("--lang", default="en", help="Language code")
    parser.add_argument("--algorithm", default="", help="Optional single algorithmId filter")
    parser.add_argument("--device", default="cpu", help="Device: cpu or cuda")
    parser.add_argument("--threads", type=int, default=8, help="CPU threads")
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files")
    args = parser.parse_args()

    catalog_path = Path(args.catalog).resolve()
    public_dir = Path(args.public_dir).resolve()
    manifest_path = Path(args.manifest).resolve()
    wav_staging_dir = Path(args.wav_staging_dir).resolve()
    model_dir = Path(args.model_dir).resolve()

    with catalog_path.open("r", encoding="utf-8") as f:
        catalog = json.load(f)

    items = catalog.get("items", [])
    if args.algorithm:
        items = [it for it in items if it.get("algorithmId") == args.algorithm]

    if not items:
        print(f"No items matched (algorithm={args.algorithm!r}).", file=sys.stderr)
        return 1

    manifest: dict = {
        "version": 2,
        "provider": "mithi-v2-flash",
        "voice": args.voice,
        "lang": args.lang,
        "sampleRate": SAMPLE_RATE,
        "channels": 1,
        "format": "mp3",
        "algorithms": {},
    }
    if args.algorithm and manifest_path.exists():
        try:
            with manifest_path.open("r", encoding="utf-8") as f:
                existing = json.load(f)
                if isinstance(existing.get("algorithms"), dict):
                    manifest["algorithms"] = existing["algorithms"]
        except Exception:
            pass

    sys.path.insert(0, str(model_dir))
    os.chdir(str(model_dir))
    import torch

    if args.threads > 0:
        torch.set_num_threads(args.threads)

    from run import Mithi

    t_load0 = time.time()
    tts = Mithi(device=args.device)
    print(
        f"Loaded Mithi ({args.voice}, {args.lang}, device={args.device}) in {time.time() - t_load0:.2f}s",
        flush=True,
    )

    generated_count = 0
    skipped_count = 0
    total_mp3_bytes = 0
    total_wav_bytes = 0
    total_duration_sec = 0.0

    for idx, item in enumerate(items, start=1):
        algo_id = item["algorithmId"]
        clip_id = item["clipId"]
        manifest_key = item["manifestKey"]
        public_path = item["publicPath"]
        rel_path = public_path.lstrip("/")
        out_mp3 = public_dir / rel_path
        out_mp3.parent.mkdir(parents=True, exist_ok=True)

        wav_file = wav_staging_dir / algo_id / f"{clip_id}.wav"
        wav_file.parent.mkdir(parents=True, exist_ok=True)

        if out_mp3.exists() and not args.force and out_mp3.stat().st_size > 2000:
            skipped_count += 1
        else:
            audio = synthesize_with_pauses(tts, item["text"], lang=args.lang, voice=args.voice)
            tts.save(audio, str(wav_file))
            sf.write(str(out_mp3), audio, SAMPLE_RATE, format="MP3", subtype="MPEG_LAYER_III")
            generated_count += 1
            total_duration_sec += len(audio) / float(SAMPLE_RATE)

        if out_mp3.exists():
            total_mp3_bytes += out_mp3.stat().st_size
        if wav_file.exists():
            total_wav_bytes += wav_file.stat().st_size

        algo_entry = manifest["algorithms"].setdefault(algo_id, {})
        algo_entry[manifest_key] = public_path

        if idx % 5 == 0 or idx == len(items):
            print(f"[{idx}/{len(items)}] {algo_id}/{clip_id} -> {public_path}", flush=True)

    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    with manifest_path.open("w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")

    print(
        f"Done. generated={generated_count}, skipped={skipped_count}, "
        f"total_files={len(items)}, mp3_size_mb={total_mp3_bytes / (1024 * 1024):.2f} MB, "
        f"wav_staging_mb={total_wav_bytes / (1024 * 1024):.2f} MB, "
        f"new_audio_sec={total_duration_sec:.1f}s",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
