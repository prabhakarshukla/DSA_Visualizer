import fs from "node:fs";
import path from "node:path";
import { DS_NARRATION_SCRIPTS } from "../../lib/voice/scripts/ds-scripts.ts";
import { GRAPH_NARRATION_SCRIPTS } from "../../lib/voice/scripts/graph-scripts.ts";
import { SEARCHING_SORTING_NARRATION_SCRIPTS } from "../../lib/voice/scripts/searching-sorting-scripts.ts";
import { GREEDY_DP_BT_STR_NARRATION_SCRIPTS } from "../../lib/voice/scripts/greedy-dp-bt-str-scripts.ts";
import { normalizePronunciation } from "../../lib/voice/voice-engine.ts";

const ALL_NARRATION_SCRIPTS = {
  ...DS_NARRATION_SCRIPTS,
  ...GRAPH_NARRATION_SCRIPTS,
  ...SEARCHING_SORTING_NARRATION_SCRIPTS,
  ...GREEDY_DP_BT_STR_NARRATION_SCRIPTS,
};

const outPath = path.resolve("scripts/voice/narration-catalog.json");
const items = [];

for (const [algorithmId, script] of Object.entries(ALL_NARRATION_SCRIPTS)) {
  for (const clipId of ["explanation", "walkthrough"]) {
    const clip = script.clips[clipId];
    const raw = clip.pronunciationText ?? clip.text;
    // Preserve paragraph breaks (\n\n) so Python inserts clean conceptual transition pauses
    const paragraphs = raw
      .split(/\n\s*\n/)
      .map((p) => normalizePronunciation(p))
      .filter(Boolean);
    const spoken = paragraphs.join("\n\n");
    items.push({
      algorithmId,
      clipId,
      manifestKey:
        clipId === "explanation"
          ? "explanationAudio"
          : "visualizationWalkthroughAudio",
      text: spoken,
      publicPath: `/audio/mithi/${algorithmId}/${clipId}.mp3`,
    });
  }
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(
  outPath,
  JSON.stringify(
    { generatedAt: new Date().toISOString(), count: items.length, items },
    null,
    2
  )
);
console.log(
  `Exported ${items.length} two-clip narration items across ${Object.keys(ALL_NARRATION_SCRIPTS).length} algorithms to ${outPath}`
);
