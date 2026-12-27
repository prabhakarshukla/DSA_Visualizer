"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  VoiceEngine,
  hasIndianEnglishVoice,
  hasMaleEnglishVoice,
  selectBestIndianMaleVoice,
} from "@/lib/voice/voice-engine";
import { MithiAudioProvider } from "@/lib/voice/mithi-audio-provider";
import { NeuralTtsProvider } from "@/lib/voice/neural-provider";
import {
  buildStepNarrationText,
  getNarrationScriptByPathname,
} from "@/lib/voice/narration-content";
import {
  DEFAULT_VOICE_SPEED,
  type AlgorithmNarrationScript,
  type NarrationClipId,
  type VoiceOption,
  type VoicePlaybackState,
  type VoiceProviderKind,
  type VoiceSpeed,
  type VoiceStepEvent,
} from "@/lib/voice/voice-types";

type VoiceContextValue = {
  script: AlgorithmNarrationScript | undefined;
  voiceEnabled: boolean;
  playbackState: VoicePlaybackState;
  playbackProgress: number;
  activeClipId: NarrationClipId;
  speed: VoiceSpeed;
  muted: boolean;
  followSteps: boolean;
  voices: VoiceOption[];
  selectedVoiceId: string | null;
  hasIndianEnglish: boolean;
  hasMaleEnglish: boolean;
  neuralConfigured: boolean;
  neuralStatusMessage: string;
  isPreviewing: boolean;
  providerKind: VoiceProviderKind;
  providerQualityNote: string;
  errorMessage: string | null;
  liveStepText: string | null;
  setVoiceEnabled: (enabled: boolean) => void;
  playOrResume: () => void;
  playClip: (clipId: NarrationClipId) => void;
  selectClip: (clipId: NarrationClipId) => void;
  pause: () => void;
  stop: () => void;
  replayClip: () => void;
  setSpeed: (speed: VoiceSpeed) => void;
  toggleMute: () => void;
  setVoiceId: (voiceId: string) => void;
  previewVoice: (voiceId?: string | null) => void;
  stopPreview: () => void;
  setFollowSteps: (enabled: boolean) => void;
  reportStepEvent: (event: VoiceStepEvent) => void;
  notifyVisualizerPaused: () => void;
  notifyVisualizerReset: () => void;
};

const VoiceContext = createContext<VoiceContextValue | null>(null);

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const script = useMemo(() => getNarrationScriptByPathname(pathname), [pathname]);

  const mithiProviderRef = useRef<MithiAudioProvider | null>(null);
  const neuralProviderRef = useRef<NeuralTtsProvider | null>(null);
  const engineRef = useRef<VoiceEngine | null>(null);
  const getEngine = useCallback(() => {
    if (!mithiProviderRef.current) {
      mithiProviderRef.current = new MithiAudioProvider();
    }
    if (!neuralProviderRef.current) {
      neuralProviderRef.current = new NeuralTtsProvider();
    }
    if (!engineRef.current) {
      engineRef.current = new VoiceEngine({
        mithiProvider: mithiProviderRef.current,
        neuralProvider: neuralProviderRef.current,
      });
    }
    return engineRef.current;
  }, []);

  const [providerKind, setProviderKind] = useState<VoiceProviderKind>("unavailable");
  const [providerQualityNote, setProviderQualityNote] = useState<string>(
    "Checking voice support..."
  );
  const [voiceEnabled, setVoiceEnabledState] = useState(false);
  const [playbackState, setPlaybackState] = useState<VoicePlaybackState>("idle");
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [activeClipId, setActiveClipId] = useState<NarrationClipId>("explanation");
  const [speed, setSpeedState] = useState<VoiceSpeed>(DEFAULT_VOICE_SPEED);
  const [muted, setMuted] = useState(false);
  const [followSteps, setFollowStepsState] = useState(true);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>(null);
  const [hasIndianEnglish, setHasIndianEnglish] = useState(false);
  const [hasMaleEnglish, setHasMaleEnglish] = useState(false);
  const [neuralConfigured, setNeuralConfigured] = useState(false);
  const [neuralStatusMessage, setNeuralStatusMessage] = useState(
    "Checking neural Indian English TTS configuration..."
  );
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveStepText, setLiveStepText] = useState<string | null>(null);

  const lastStepKeyRef = useRef<string | null>(null);
  const voiceEnabledRef = useRef<boolean>(voiceEnabled);
  const speedRef = useRef<VoiceSpeed>(speed);
  const mutedRef = useRef<boolean>(muted);
  const voiceIdRef = useRef<string | null>(selectedVoiceId);
  const followStepsRef = useRef<boolean>(followSteps);
  const playbackStateRef = useRef<VoicePlaybackState>(playbackState);
  const activeClipIdRef = useRef<NarrationClipId>(activeClipId);
  const liveStepTextRef = useRef<string | null>(liveStepText);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);
  useEffect(() => {
    voiceIdRef.current = selectedVoiceId;
  }, [selectedVoiceId]);
  useEffect(() => {
    followStepsRef.current = followSteps;
  }, [followSteps]);
  useEffect(() => {
    playbackStateRef.current = playbackState;
  }, [playbackState]);
  useEffect(() => {
    activeClipIdRef.current = activeClipId;
  }, [activeClipId]);
  useEffect(() => {
    liveStepTextRef.current = liveStepText;
  }, [liveStepText]);

  useEffect(() => {
    const engine = getEngine();
    let active = true;
    const refreshVoices = async () => {
      const neural = neuralProviderRef.current;
      if (neural) {
        const neuralStatus = await neural.refreshAvailability();
        if (!active) return;
        setNeuralConfigured(neuralStatus.configured);
        setNeuralStatusMessage(neuralStatus.message);
      }

      const kind = engine.getActiveProviderKind();
      const list = await engine.listVoices();
      if (!active) return;
      setProviderKind(kind);
      setVoices(list);
      setHasIndianEnglish(hasIndianEnglishVoice(list));
      setHasMaleEnglish(hasMaleEnglishVoice(list));

      let storedVoiceId: string | null = null;
      let userConfirmedFallback = false;
      try {
        const storedEnabled = window.localStorage.getItem("dsa-voice-enabled");
        if (storedEnabled === "true") {
          setVoiceEnabledState(true);
          voiceEnabledRef.current = true;
        }
        const storedFollow = window.localStorage.getItem("dsa-voice-follow");
        if (storedFollow === "false") {
          setFollowStepsState(false);
          followStepsRef.current = false;
        } else if (storedFollow === "true") {
          setFollowStepsState(true);
          followStepsRef.current = true;
        }
        storedVoiceId = window.localStorage.getItem("dsa-voice-id");
        userConfirmedFallback =
          window.localStorage.getItem("dsa-voice-user-selected") === "true";
        const storedSpeed = Number(window.localStorage.getItem("dsa-voice-speed"));
        if (
          storedSpeed === 0.75 ||
          storedSpeed === 0.9 ||
          storedSpeed === 1 ||
          storedSpeed === 1.25 ||
          storedSpeed === 1.5
        ) {
          setSpeedState(storedSpeed);
          speedRef.current = storedSpeed;
        }
      } catch {
        // Ignore storage errors
      }

      const bestIndianMale = selectBestIndianMaleVoice(list);
      let activeId = voiceIdRef.current;
      const storedOption = storedVoiceId
        ? list.find((v) => v.id === storedVoiceId) ?? null
        : null;

      if (!activeId && storedOption && (storedOption.isIndianEnglish || userConfirmedFallback)) {
        activeId = storedOption.id;
        setSelectedVoiceId(storedOption.id);
      }
      if (!activeId && bestIndianMale) {
        activeId = bestIndianMale.id;
        setSelectedVoiceId(bestIndianMale.id);
        try {
          window.localStorage.setItem("dsa-voice-id", bestIndianMale.id);
        } catch {
          // Ignore storage errors
        }
      }
      const chosen = list.find((v) => v.id === activeId) ?? null;
      setProviderQualityNote(engine.getProviderQualityNote(chosen));
    };

    void refreshVoices();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const handler = () => {
        void refreshVoices();
      };
      window.speechSynthesis.addEventListener?.("voiceschanged", handler);
      return () => {
        active = false;
        window.speechSynthesis.removeEventListener?.("voiceschanged", handler);
      };
    }

    return () => {
      active = false;
    };
  }, [getEngine]);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setPlaybackState("idle");
    setPlaybackProgress(0);
    setIsPreviewing(false);
    setActiveClipId("explanation");
    setLiveStepText(null);
    setErrorMessage(null);
  }

  useEffect(() => {
    engineRef.current?.cancel();
    lastStepKeyRef.current = null;
  }, [pathname]);

  useEffect(() => {
    const engine = engineRef.current;
    return () => {
      engine?.dispose();
    };
  }, []);

  const speakClip = useCallback(
    (clipId: NarrationClipId, targetScript: AlgorithmNarrationScript) => {
      if (!voiceEnabledRef.current) return;
      const engine = engineRef.current;
      const clip = targetScript.clips[clipId];
      if (!engine || !clip) return;

      setErrorMessage(null);
      setLiveStepText(null);
      setIsPreviewing(false);
      setActiveClipId(clipId);
      activeClipIdRef.current = clipId;
      setPlaybackProgress(0);
      setPlaybackState("loading");

      const textToSpeak = clip.pronunciationText ?? clip.text;
      engine.speak({
        text: textToSpeak,
        rate: speedRef.current,
        voiceId: voiceIdRef.current,
        muted: mutedRef.current,
        algorithmId: targetScript.slug,
        stepId: clip.id,
        onStart: () => {
          setPlaybackState("playing");
        },
        onProgress: (progress) => {
          setPlaybackProgress(progress);
        },
        onEnd: () => {
          setPlaybackProgress(0);
          setPlaybackState("idle");
        },
        onError: (msg) => {
          setPlaybackProgress(0);
          setPlaybackState("error");
          setErrorMessage(msg);
        },
      });
    },
    []
  );

  const setVoiceEnabled = useCallback((enabled: boolean) => {
    setVoiceEnabledState(enabled);
    voiceEnabledRef.current = enabled;
    try {
      window.localStorage.setItem("dsa-voice-enabled", String(enabled));
    } catch {
      // Ignore storage errors
    }
    if (!enabled) {
      engineRef.current?.cancel();
      setPlaybackState("idle");
      setPlaybackProgress(0);
      setIsPreviewing(false);
      setLiveStepText(null);
      setErrorMessage(null);
    }
  }, []);

  const playOrResume = useCallback(() => {
    if (!script || !voiceEnabledRef.current) return;
    setIsPreviewing(false);
    if (playbackStateRef.current === "paused") {
      engineRef.current?.resume();
      setPlaybackState("playing");
      return;
    }
    speakClip(activeClipIdRef.current, script);
  }, [script, speakClip]);

  const playClip = useCallback(
    (clipId: NarrationClipId) => {
      if (!script) return;
      if (!voiceEnabledRef.current) {
        setVoiceEnabled(true);
      }
      speakClip(clipId, script);
    },
    [script, speakClip, setVoiceEnabled]
  );

  const selectClip = useCallback(
    (clipId: NarrationClipId) => {
      if (clipId === activeClipIdRef.current) return;
      engineRef.current?.cancel();
      setPlaybackState("idle");
      setPlaybackProgress(0);
      setIsPreviewing(false);
      setLiveStepText(null);
      setActiveClipId(clipId);
      activeClipIdRef.current = clipId;
    },
    []
  );

  const pause = useCallback(() => {
    if (playbackStateRef.current !== "playing") return;
    engineRef.current?.pause();
    setPlaybackState("paused");
  }, []);

  const stop = useCallback(() => {
    engineRef.current?.cancel();
    setPlaybackState("idle");
    setPlaybackProgress(0);
    setIsPreviewing(false);
    setLiveStepText(null);
    setErrorMessage(null);
  }, []);

  const replayClip = useCallback(() => {
    if (!script || !voiceEnabledRef.current) return;
    speakClip(activeClipIdRef.current, script);
  }, [script, speakClip]);

  const setSpeed = useCallback(
    (nextSpeed: VoiceSpeed) => {
      setSpeedState(nextSpeed);
      speedRef.current = nextSpeed;
      try {
        window.localStorage.setItem("dsa-voice-speed", String(nextSpeed));
      } catch {
        // Ignore storage errors
      }
      if (script && playbackStateRef.current === "playing" && !liveStepText) {
        speakClip(activeClipIdRef.current, script);
      }
    },
    [script, liveStepText, speakClip]
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !mutedRef.current;
    setMuted(nextMuted);
    mutedRef.current = nextMuted;
    if (nextMuted) {
      engineRef.current?.cancel();
      if (playbackStateRef.current === "playing") {
        setPlaybackState("idle");
      }
    }
  }, []);

  const setVoiceId = useCallback(
    (voiceId: string) => {
      setSelectedVoiceId(voiceId);
      voiceIdRef.current = voiceId;
      setErrorMessage(null);
      try {
        window.localStorage.setItem("dsa-voice-id", voiceId);
        window.localStorage.setItem("dsa-voice-user-selected", "true");
      } catch {
        // Ignore storage errors
      }
      const selected = voices.find((v) => v.id === voiceId) ?? null;
      setProviderQualityNote(getEngine().getProviderQualityNote(selected));
      if (script && playbackStateRef.current === "playing" && !liveStepText) {
        speakClip(activeClipIdRef.current, script);
      }
    },
    [script, liveStepText, speakClip, voices, getEngine]
  );

  const stopPreview = useCallback(() => {
    engineRef.current?.cancel();
    setIsPreviewing(false);
  }, []);

  const previewVoice = useCallback(
    (targetVoiceId?: string | null) => {
      const id = targetVoiceId ?? voiceIdRef.current;
      if (!id) {
        setErrorMessage("Select a voice in Voice Settings first to preview it.");
        return;
      }
      const engine = getEngine();
      setErrorMessage(null);
      setIsPreviewing(true);
      engine.speak({
        text: "Imagine you are searching for a name in a phone book. You would not check every name one by one, right? You would open the middle and decide which half to search next.",
        rate: speedRef.current,
        voiceId: id,
        muted: false,
        algorithmId: script?.slug ?? "graphs-dijkstra",
        stepId: "explanation",
        onStart: () => setIsPreviewing(true),
        onEnd: () => setIsPreviewing(false),
        onError: (msg) => {
          setIsPreviewing(false);
          setErrorMessage(msg);
        },
      });
    },
    [getEngine, script?.slug]
  );

  const setFollowSteps = useCallback((enabled: boolean) => {
    setFollowStepsState(enabled);
    followStepsRef.current = enabled;
    try {
      window.localStorage.setItem("dsa-voice-follow", String(enabled));
    } catch {
      // Ignore storage errors
    }
    if (!enabled) {
      engineRef.current?.cancel();
      setLiveStepText(null);
      if (playbackStateRef.current === "playing") {
        setPlaybackState("idle");
      }
    }
  }, []);

  const reportStepEvent = useCallback((event: VoiceStepEvent) => {
    if (!voiceEnabledRef.current || !followStepsRef.current || mutedRef.current) return;
    if (lastStepKeyRef.current === event.key) return;
    lastStepKeyRef.current = event.key;

    const spoken = buildStepNarrationText(event);
    if (!spoken) return;

    const engine = engineRef.current;
    if (!engine) return;

    setErrorMessage(null);
    setLiveStepText(spoken);
    setPlaybackState("loading");

    engine.speak({
      text: spoken,
      rate: speedRef.current,
      voiceId: voiceIdRef.current,
      muted: mutedRef.current,
      onStart: () => {
        setPlaybackState("playing");
      },
      onEnd: () => {
        setPlaybackState("idle");
      },
      onError: (msg) => {
        setPlaybackState("error");
        setErrorMessage(msg);
      },
    });
  }, []);

  const notifyVisualizerPaused = useCallback(() => {
    if (!followStepsRef.current || !liveStepTextRef.current) return;
    engineRef.current?.cancel();
    setPlaybackState("idle");
  }, []);

  const notifyVisualizerReset = useCallback(() => {
    lastStepKeyRef.current = null;
    if (!liveStepTextRef.current) return;
    engineRef.current?.cancel();
    setLiveStepText(null);
    setPlaybackState("idle");
  }, []);

  const value = useMemo<VoiceContextValue>(
    () => ({
      script,
      voiceEnabled,
      playbackState,
      playbackProgress,
      activeClipId,
      speed,
      muted,
      followSteps,
      voices,
      selectedVoiceId,
      hasIndianEnglish,
      hasMaleEnglish,
      neuralConfigured,
      neuralStatusMessage,
      isPreviewing,
      providerKind,
      providerQualityNote,
      errorMessage,
      liveStepText,
      setVoiceEnabled,
      playOrResume,
      playClip,
      selectClip,
      pause,
      stop,
      replayClip,
      setSpeed,
      toggleMute,
      setVoiceId,
      previewVoice,
      stopPreview,
      setFollowSteps,
      reportStepEvent,
      notifyVisualizerPaused,
      notifyVisualizerReset,
    }),
    [
      script,
      voiceEnabled,
      playbackState,
      playbackProgress,
      activeClipId,
      speed,
      muted,
      followSteps,
      voices,
      selectedVoiceId,
      hasIndianEnglish,
      hasMaleEnglish,
      neuralConfigured,
      neuralStatusMessage,
      isPreviewing,
      providerKind,
      providerQualityNote,
      errorMessage,
      liveStepText,
      setVoiceEnabled,
      playOrResume,
      playClip,
      selectClip,
      pause,
      stop,
      replayClip,
      setSpeed,
      toggleMute,
      setVoiceId,
      previewVoice,
      stopPreview,
      setFollowSteps,
      reportStepEvent,
      notifyVisualizerPaused,
      notifyVisualizerReset,
    ]
  );

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useVoice(): VoiceContextValue {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error("useVoice must be used inside a VoiceProvider.");
  }
  return ctx;
}

export function useOptionalVoice(): VoiceContextValue | null {
  return useContext(VoiceContext);
}

export function useVoiceStepSync(options: {
  key: string | null;
  title?: string;
  text: string | null | undefined;
  source: VoiceStepEvent["source"];
  isPaused?: boolean;
  isIdle?: boolean;
}) {
  const voice = useOptionalVoice();
  const { key, title, text, source, isPaused, isIdle } = options;

  useEffect(() => {
    if (!voice) return;
    if (isIdle) {
      voice.notifyVisualizerReset();
      return;
    }
    if (isPaused) {
      voice.notifyVisualizerPaused();
    }
    if (key && text) {
      voice.reportStepEvent({ key, title, text, source });
    }
  }, [voice, key, title, text, source, isPaused, isIdle]);
}
