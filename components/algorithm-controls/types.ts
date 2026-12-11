export type SpeedLevel = "slow" | "medium" | "fast";

export type AlgorithmControlsProps = {
  startDisabled?: boolean;
  pauseDisabled?: boolean;
  resumeDisabled?: boolean;
  resetDisabled?: boolean;
  stepBackDisabled?: boolean;
  stepForwardDisabled?: boolean;
  speedDisabled?: boolean;
  speed: SpeedLevel;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSpeedChange: (speed: SpeedLevel) => void;
  startTooltip?: string;
  pauseTooltip?: string;
  resumeTooltip?: string;
  resetTooltip?: string;
  stepBackTooltip?: string;
  stepForwardTooltip?: string;
  speedTooltip?: string;
};
