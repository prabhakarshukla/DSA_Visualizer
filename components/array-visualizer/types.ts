export type CellState =
  | "default"
  | "comparing"
  | "active"
  | "found"
  | "sorted"
  | "swapping"
  | "eliminated";

export type ArrayCellProps = {
  value: string | number;
  index: number;
  state: CellState;
  isLast?: boolean;
};

export type AlgorithmSnapshot = {
  array: (string | number)[];
  cellStates: Record<number, CellState>;
  currentIndex: number | null;
  foundIndex: number | null;
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "found" | "not-found" | null;
  timestamp: number;
};

export type SpeedLevel = "slow" | "medium" | "fast";

export const CELL_STATE_COLORS: Record<CellState, { bg: string; border: string; text: string }> = {
  default: { bg: "#F7F1DD", border: "#D8CCA3", text: "#4B5320" },
  comparing: { bg: "#F1E8C7", border: "#7D8F3B", text: "#4B5320" },
  active: { bg: "#AAB76A", border: "#556B2F", text: "#ffffff" },
  found: { bg: "#4B5320", border: "#4B5320", text: "#ffffff" },
  sorted: { bg: "#F1E8C7", border: "#7D8F3B", text: "#4B5320" },
  eliminated: { bg: "#E9DFBA", border: "#D8CCA3", text: "#7A8650" },
  swapping: { bg: "#FED66A", border: "#AAB76A", text: "#4B5320" },
};
