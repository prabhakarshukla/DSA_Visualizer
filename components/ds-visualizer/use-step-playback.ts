"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type PlaybackSpeed = "slow" | "medium" | "fast";
export type PlaybackStatus = "idle" | "playing" | "paused" | "completed";

const SPEED_DELAY_MS: Record<PlaybackSpeed, number> = {
  slow: 1150,
  medium: 650,
  fast: 300,
};

export function useStepPlayback<TStep>() {
  const [steps, setSteps] = useState<TStep[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [speed, setSpeed] = useState<PlaybackSpeed>("medium");

  const speedRef = useRef<PlaybackSpeed>(speed);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusRef = useRef<PlaybackStatus>(status);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  useEffect(() => {
    clearTimer();
    if (status !== "playing" || steps.length === 0) return;

    if (currentIndex >= steps.length - 1) {
      return;
    }

    timerRef.current = setTimeout(() => {
      setCurrentIndex((prev) => {
        const next = Math.min(prev + 1, steps.length - 1);
        if (next >= steps.length - 1) {
          setStatus("completed");
        }
        return next;
      });
    }, SPEED_DELAY_MS[speedRef.current]);

    return () => {
      clearTimer();
    };
  }, [status, currentIndex, steps.length, speed, clearTimer]);

  const loadAndPlay = useCallback(
    (newSteps: TStep[]) => {
      clearTimer();
      setSteps(newSteps);
      setCurrentIndex(0);
      if (newSteps.length <= 1) {
        setStatus("completed");
      } else {
        setStatus("playing");
      }
    },
    [clearTimer]
  );

  const play = useCallback(() => {
    if (steps.length === 0) return;
    clearTimer();
    if (currentIndex >= steps.length - 1) {
      setCurrentIndex(0);
    }
    setStatus(steps.length <= 1 ? "completed" : "playing");
  }, [steps.length, currentIndex, clearTimer]);

  const pause = useCallback(() => {
    if (statusRef.current !== "playing") return;
    clearTimer();
    setStatus("paused");
  }, [clearTimer]);

  const stepForward = useCallback(() => {
    if (steps.length === 0 || currentIndex >= steps.length - 1) return;
    clearTimer();
    const next = currentIndex + 1;
    setCurrentIndex(next);
    setStatus(next >= steps.length - 1 ? "completed" : "paused");
  }, [steps.length, currentIndex, clearTimer]);

  const stepBackward = useCallback(() => {
    if (steps.length === 0 || currentIndex <= 0) return;
    clearTimer();
    setCurrentIndex((prev) => Math.max(0, prev - 1));
    setStatus("paused");
  }, [steps.length, currentIndex, clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setSteps([]);
    setCurrentIndex(0);
    setStatus("idle");
  }, [clearTimer]);

  const currentStep = steps[currentIndex] ?? null;

  return {
    steps,
    currentIndex,
    currentStep,
    status,
    speed,
    setSpeed,
    loadAndPlay,
    play,
    pause,
    stepForward,
    stepBackward,
    reset,
  };
}
