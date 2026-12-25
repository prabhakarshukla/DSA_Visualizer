"use client";

import Link from "next/link";
import { Plus, Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { GREEDY_DP_BEGINNER_GUIDES } from "@/lib/learning/greedy-dp";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import type { CellState } from "@/components/array-visualizer/types";
import { cn, pseudoRandom } from "@/lib/utils";

const defaultItems: KnapsackItem[] = [
  { id: "A", value: 60, weight: 10 },
  { id: "B", value: 100, weight: 20 },
  { id: "C", value: 120, weight: 30 },
];

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type KnapsackItem = {
  id: string;
  value: number;
  weight: number;
};

type DPCell = {
  value: number;
  included: boolean; // whether item i was included at capacity w
};

type KnapsackStep = {
  items: KnapsackItem[];
  capacity: number;
  dpTable: DPCell[][]; // dpTable[i][w] for i items, capacity w
  currentItem: number | null; // item index being processed (1-indexed in DP)
  currentCapacity: number | null; // capacity being processed
  includeCandidate: number | null; // DP[i-1][w - weight[i]] + value[i]
  excludeCandidate: number | null; // DP[i-1][w]
  chosenCandidate: "include" | "exclude" | null;
  selectedItems: string[]; // item IDs in final solution
  backtracking: boolean; // whether in reconstruction phase
  backtrackItem: number | null; // item index being backtracked
  backtrackCapacity: number | null; // capacity being backtracked
  comparisons: number;
  tableCellsFilled: number;
  phase: "fill-table" | "reconstruct" | "complete";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: items, capacity",
  "n = items.length",
  "DP = array of (n+1) x (capacity+1), initialized to 0",
  "for i = 1 to n:",
  "    for w = 0 to capacity:",
  "        if items[i-1].weight <= w:",
  "            exclude = DP[i-1][w]",
  "            include = items[i-1].value + DP[i-1][w - items[i-1].weight]",
  "            DP[i][w] = max(exclude, include)",
  "        else:",
  "            DP[i][w] = DP[i-1][w]",
  "Reconstruct from DP[n][capacity]:",
  "    i = n, w = capacity",
  "    while i > 0 and w > 0:",
  "        if DP[i][w] != DP[i-1][w]:",
  "            select item i-1",
  "            w -= items[i-1].weight",
  "        i -= 1",
  "return DP[n][capacity]",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "n = items.length",
  1: "DP = array of (n+1) x (capacity+1), initialized to 0",
  2: "for i = 1 to n:",
  3: "    for w = 0 to capacity:",
  4: "        if items[i-1].weight <= w:",
  5: "            exclude = DP[i-1][w]",
  6: "            include = items[i-1].value + DP[i-1][w - items[i-1].weight]",
  7: "            DP[i][w] = max(exclude, include)",
  8: "        else:",
  9: "            DP[i][w] = DP[i-1][w]",
  10: "Reconstruct from DP[n][capacity]:",
  11: "    i = n, w = capacity",
  12: "    while i > 0 and w > 0:",
  13: "        if DP[i][w] != DP[i-1][w]:",
  14: "            select item i-1",
  15: "            w -= items[i-1].weight",
  16: "        i -= 1",
  17: "return DP[n][capacity]",
};

function generateSteps(items: KnapsackItem[], capacity: number): KnapsackStep[] {
  const steps: KnapsackStep[] = [];
  let stepIndex = 0;
  let totalComparisons = 0;
  let tableCellsFilled = 0;

  const addStep = ({
    items: stepItems,
    cap,
    dpTable,
    currentItem,
    currentCapacity,
    includeCandidate,
    excludeCandidate,
    chosenCandidate,
    selectedItems,
    backtracking,
    backtrackItem,
    backtrackCapacity,
    comparisons,
    tableCellsFilled: tcFilled,
    phase,
    explanation,
    pseudocodeLine,
    result,
  }: {
    items: KnapsackItem[];
    cap: number;
    dpTable: DPCell[][];
    currentItem: number | null;
    currentCapacity: number | null;
    includeCandidate: number | null;
    excludeCandidate: number | null;
    chosenCandidate: "include" | "exclude" | null;
    selectedItems: string[];
    backtracking: boolean;
    backtrackItem: number | null;
    backtrackCapacity: number | null;
    comparisons: number;
    tableCellsFilled: number;
    phase: "fill-table" | "reconstruct" | "complete";
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      items: [...stepItems],
      capacity: cap,
      dpTable: dpTable.map((row) => [...row]),
      currentItem,
      currentCapacity,
      includeCandidate,
      excludeCandidate,
      chosenCandidate,
      selectedItems: [...selectedItems],
      backtracking,
      backtrackItem,
      backtrackCapacity,
      comparisons,
      tableCellsFilled: tcFilled,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Handle empty input
  if (items.length === 0) {
    addStep({
      items: [],
      cap: capacity,
      dpTable: [[{ value: 0, included: false }]],
      currentItem: null,
      currentCapacity: null,
      includeCandidate: null,
      excludeCandidate: null,
      chosenCandidate: null,
      selectedItems: [],
      backtracking: false,
      backtrackItem: null,
      backtrackCapacity: null,
      comparisons: 0,
      tableCellsFilled: 0,
      phase: "complete",
      explanation: "No items to process. Maximum value is 0.",
      pseudocodeLine: "return DP[n][capacity]",
      result: "completed",
    });
    return steps;
  }

  // Validate capacity
  if (!Number.isFinite(capacity) || capacity < 0) {
    addStep({
      items: [...items],
      cap: capacity,
      dpTable: [[{ value: 0, included: false }]],
      currentItem: null,
      currentCapacity: null,
      includeCandidate: null,
      excludeCandidate: null,
      chosenCandidate: null,
      selectedItems: [],
      backtracking: false,
      backtrackItem: null,
      backtrackCapacity: null,
      comparisons: 0,
      tableCellsFilled: 0,
      phase: "complete",
      explanation: `Invalid capacity ${capacity}. Capacity must be a non-negative integer.`,
      pseudocodeLine: "return DP[n][capacity]",
      result: "completed",
    });
    return steps;
  }

  // Validate items
  for (const item of items) {
    if (!Number.isFinite(item.weight) || item.weight <= 0) {
      addStep({
        items: [...items],
        cap: capacity,
        dpTable: [[{ value: 0, included: false }]],
        currentItem: null,
        currentCapacity: null,
        includeCandidate: null,
        excludeCandidate: null,
        chosenCandidate: null,
        selectedItems: [],
        backtracking: false,
        backtrackItem: null,
        backtrackCapacity: null,
        comparisons: 0,
        tableCellsFilled: 0,
        phase: "complete",
        explanation: `Invalid input: item ${item.id} has weight ${item.weight}. Weight must be a positive integer.`,
        pseudocodeLine: "return DP[n][capacity]",
        result: "completed",
      });
      return steps;
    }
    if (!Number.isFinite(item.value) || item.value < 0) {
      addStep({
        items: [...items],
        cap: capacity,
        dpTable: [[{ value: 0, included: false }]],
        currentItem: null,
        currentCapacity: null,
        includeCandidate: null,
        excludeCandidate: null,
        chosenCandidate: null,
        selectedItems: [],
        backtracking: false,
        backtrackItem: null,
        backtrackCapacity: null,
        comparisons: 0,
        tableCellsFilled: 0,
        phase: "complete",
        explanation: `Invalid input: item ${item.id} has value ${item.value}. Value must be a non-negative number.`,
        pseudocodeLine: "return DP[n][capacity]",
        result: "completed",
      });
      return steps;
    }
  }

  const n = items.length;
  const W = capacity;

  // Initialize DP table with (n+1) rows and (W+1) columns
  const dpTable: DPCell[][] = [];
  for (let i = 0; i <= n; i += 1) {
    dpTable[i] = [];
    for (let w = 0; w <= W; w += 1) {
      dpTable[i][w] = { value: 0, included: false };
    }
  }

  // Initial state
  addStep({
    items: [...items],
    cap: W,
    dpTable: dpTable.map((row) => [...row]),
    currentItem: null,
    currentCapacity: null,
    includeCandidate: null,
    excludeCandidate: null,
    chosenCandidate: null,
    selectedItems: [],
    backtracking: false,
    backtrackItem: null,
    backtrackCapacity: null,
    comparisons: totalComparisons,
    tableCellsFilled: 0,
    phase: "fill-table",
    explanation: `DP table initialized: ${n + 1} rows (items) x ${W + 1} columns (capacities).`,
    pseudocodeLine: pseudocodeLineByStep[1],
    result: "running",
  });

  // Fill DP table
  for (let i = 1; i <= n; i += 1) {
    const item = items[i - 1];

    for (let w = 0; w <= W; w += 1) {
      totalComparisons += 1;
      tableCellsFilled += 1;

      // Show current cell being processed
      const processingCellStates: Record<number, CellState> = {};
      processingCellStates[i * (W + 1) + w] = "active";

      addStep({
        items: [...items],
        cap: W,
        dpTable: dpTable.map((row) => [...row]),
        currentItem: i,
        currentCapacity: w,
        includeCandidate: null,
        excludeCandidate: null,
        chosenCandidate: null,
        selectedItems: [],
        backtracking: false,
        backtrackItem: null,
        backtrackCapacity: null,
        comparisons: totalComparisons,
        tableCellsFilled,
        phase: "fill-table",
        explanation: `Computing DP[${i}][${w}] for item "${item.id}" (weight=${item.weight}, value=${item.value}).`,
        pseudocodeLine: pseudocodeLineByStep[3],
        result: "running",
      });

      if (item.weight <= w) {
        const exclude = dpTable[i - 1][w].value;
        const include = item.value + dpTable[i - 1][w - item.weight].value;
        totalComparisons += 2;

        const chosen: "include" | "exclude" = include > exclude ? "include" : "exclude";
        const newValue = chosen === "include" ? include : exclude;

        dpTable[i][w] = { value: newValue, included: chosen === "include" };

        addStep({
          items: [...items],
          cap: W,
          dpTable: dpTable.map((row) => [...row]),
          currentItem: i,
          currentCapacity: w,
          includeCandidate: include,
          excludeCandidate: exclude,
          chosenCandidate: chosen,
          selectedItems: [],
          backtracking: false,
          backtrackItem: null,
          backtrackCapacity: null,
          comparisons: totalComparisons,
          tableCellsFilled,
          phase: "fill-table",
          explanation: `Item "${item.id}" weight=${item.weight} <= capacity ${w}. exclude=DP[${i - 1}][${w}]=${exclude}, include=${item.value}+DP[${i - 1}][${w - item.weight}]=${include}. Chose ${chosen}.`,
          pseudocodeLine: pseudocodeLineByStep[7],
          result: "running",
        });
      } else {
        dpTable[i][w] = { value: dpTable[i - 1][w].value, included: false };

        addStep({
          items: [...items],
          cap: W,
          dpTable: dpTable.map((row) => [...row]),
          currentItem: i,
          currentCapacity: w,
          includeCandidate: null,
          excludeCandidate: dpTable[i - 1][w].value,
          chosenCandidate: "exclude",
          selectedItems: [],
          backtracking: false,
          backtrackItem: null,
          backtrackCapacity: null,
          comparisons: totalComparisons,
          tableCellsFilled,
          phase: "fill-table",
          explanation: `Item "${item.id}" weight=${item.weight} > capacity ${w}. Cannot include. DP[${i}][${w}]=DP[${i - 1}][${w}]=${dpTable[i - 1][w].value}.`,
          pseudocodeLine: pseudocodeLineByStep[9],
          result: "running",
        });
      }
    }
  }

  // Reconstruction phase
  const selectedItems: string[] = [];
  let i = n;
  let w = W;

  addStep({
    items: [...items],
    cap: W,
    dpTable: dpTable.map((row) => [...row]),
    currentItem: null,
    currentCapacity: null,
    includeCandidate: null,
    excludeCandidate: null,
    chosenCandidate: null,
    selectedItems: [...selectedItems],
    backtracking: true,
    backtrackItem: i,
    backtrackCapacity: w,
    comparisons: totalComparisons,
    tableCellsFilled,
    phase: "reconstruct",
    explanation: `Starting reconstruction from DP[${n}][${W}]=${dpTable[n][W].value}.`,
    pseudocodeLine: pseudocodeLineByStep[10],
    result: "running",
  });

  while (i > 0 && w > 0) {
    const item = items[i - 1];

    if (dpTable[i][w].value !== dpTable[i - 1][w].value) {
      // Item was included
      selectedItems.unshift(item.id);

      addStep({
        items: [...items],
        cap: W,
        dpTable: dpTable.map((row) => [...row]),
        currentItem: null,
        currentCapacity: null,
        includeCandidate: null,
        excludeCandidate: null,
        chosenCandidate: null,
        selectedItems: [...selectedItems],
        backtracking: true,
        backtrackItem: i,
        backtrackCapacity: w,
        comparisons: totalComparisons,
        tableCellsFilled,
        phase: "reconstruct",
        explanation: `DP[${i}][${w}]=${dpTable[i][w].value} != DP[${i - 1}][${w}]=${dpTable[i - 1][w].value}. Selected item "${item.id}".`,
        pseudocodeLine: pseudocodeLineByStep[13],
        result: "running",
      });

      w -= item.weight;
      i -= 1;

      addStep({
        items: [...items],
        cap: W,
        dpTable: dpTable.map((row) => [...row]),
        currentItem: null,
        currentCapacity: null,
        includeCandidate: null,
        excludeCandidate: null,
        chosenCandidate: null,
        selectedItems: [...selectedItems],
        backtracking: true,
        backtrackItem: i,
        backtrackCapacity: w,
        comparisons: totalComparisons,
        tableCellsFilled,
        phase: "reconstruct",
        explanation: `Reduced capacity to ${w}. Moving to item index ${i}.`,
        pseudocodeLine: pseudocodeLineByStep[15],
        result: "running",
      });
    } else {
      // Item was not included
      addStep({
        items: [...items],
        cap: W,
        dpTable: dpTable.map((row) => [...row]),
        currentItem: null,
        currentCapacity: null,
        includeCandidate: null,
        excludeCandidate: null,
        chosenCandidate: null,
        selectedItems: [...selectedItems],
        backtracking: true,
        backtrackItem: i,
        backtrackCapacity: w,
        comparisons: totalComparisons,
        tableCellsFilled,
        phase: "reconstruct",
        explanation: `DP[${i}][${w}]=${dpTable[i][w].value} == DP[${i - 1}][${w}]=${dpTable[i - 1][w].value}. Item "${item.id}" not selected.`,
        pseudocodeLine: pseudocodeLineByStep[13],
        result: "running",
      });

      i -= 1;

      addStep({
        items: [...items],
        cap: W,
        dpTable: dpTable.map((row) => [...row]),
        currentItem: null,
        currentCapacity: null,
        includeCandidate: null,
        excludeCandidate: null,
        chosenCandidate: null,
        selectedItems: [...selectedItems],
        backtracking: true,
        backtrackItem: i,
        backtrackCapacity: w,
        comparisons: totalComparisons,
        tableCellsFilled,
        phase: "reconstruct",
        explanation: `Moving to item index ${i}.`,
        pseudocodeLine: pseudocodeLineByStep[16],
        result: "running",
      });
    }
  }

  // Final state
  const totalWeight = selectedItems.reduce((sum, id) => sum + items.find((it) => it.id === id)!.weight, 0);
  const maxValue = dpTable[n][W].value;

  addStep({
    items: [...items],
    cap: W,
    dpTable: dpTable.map((row) => [...row]),
    currentItem: null,
    currentCapacity: null,
    includeCandidate: null,
    excludeCandidate: null,
    chosenCandidate: null,
    selectedItems: [...selectedItems],
    backtracking: false,
    backtrackItem: null,
    backtrackCapacity: null,
    comparisons: totalComparisons,
    tableCellsFilled,
    phase: "complete",
    explanation: `0/1 Knapsack complete. Maximum value = ${maxValue}. Selected items: ${selectedItems.join(", ") || "none"}. Total weight = ${totalWeight}/${W}.`,
    pseudocodeLine: pseudocodeLineByStep[17],
    result: "completed",
  });

  return steps;
}

export default function KnapsackPage() {
  const [items, setItems] = useState<KnapsackItem[]>(defaultItems);
  const [rawItemsInput, setRawItemsInput] = useState<string>(() =>
    defaultItems.map((it) => `${it.id}:${it.value}:${it.weight}`).join(", ")
  );
  const [capacity, setCapacity] = useState<number>(50);
  const [rawCapacityInput, setRawCapacityInput] = useState<string>("50");
  const [inputError, setInputError] = useState<string | null>(null);
  const [capacityError, setCapacityError] = useState<string | null>(null);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<KnapsackStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [tableCellsFilled, setTableCellsFilled] = useState(0);
  const [maxValue, setMaxValue] = useState(0);
  const [totalWeight, setTotalWeight] = useState(0);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const pauseRef = useRef(false);
  const runIdRef = useRef(0);

  const currentStep = steps[currentStepIndex] ?? null;
  const isRunning = algorithmState === "running";
  const isPaused = algorithmState === "paused";
  const isLocked = isRunning || isPaused;

  const speedSleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const getSpeedMultiplier = (speedLevel: "slow" | "medium" | "fast") => {
    switch (speedLevel) {
      case "slow":
        return 1.8;
      case "medium":
        return 1;
      case "fast":
        return 0.5;
    }
  };

  const resetVisualizer = useCallback(() => {
    runIdRef.current += 1;
    cancelRef.current = true;
    pauseRef.current = false;
    setAlgorithmState("idle");
    setSteps([]);
    setCurrentStepIndex(0);
    setComparisons(0);
    setTableCellsFilled(0);
    setMaxValue(0);
    setTotalWeight(0);
    setSelectedItems([]);
    setResultMessage(null);
  }, []);

  const handleGenerateRandomItems = useCallback(() => {
    if (isLocked) return;
    const count = 3 + Math.floor(pseudoRandom(Date.now()) * 4); // 3-6 items
    const newItems: KnapsackItem[] = [];
    for (let i = 0; i < count; i += 1) {
      const id = String.fromCharCode(65 + i);
      const value = 10 + Math.floor(pseudoRandom(i * 7 + 1) * 90); // 10-100
      const weight = 1 + Math.floor(pseudoRandom(i * 13 + 2) * 30); // 1-30
      newItems.push({ id, value, weight });
    }
    const nextCapacity = 20 + Math.floor(pseudoRandom(Date.now() + 1) * 60); // 20-80
    setItems(newItems);
    setRawItemsInput(newItems.map((it) => `${it.id}:${it.value}:${it.weight}`).join(", "));
    setCapacity(nextCapacity);
    setRawCapacityInput(String(nextCapacity));
    setInputError(null);
    setCapacityError(null);
    resetVisualizer();
  }, [isLocked, resetVisualizer]);

  const handleRun = useCallback(async () => {
    if (inputError || capacityError) {
      setResultMessage(inputError || capacityError);
      return;
    }
    if (items.length === 0) {
      setResultMessage("No items to process. Add items first.");
      return;
    }
    if (!Number.isFinite(capacity) || capacity < 0) {
      setResultMessage("Capacity must be a non-negative integer.");
      return;
    }

    // Validate items
    for (const item of items) {
      if (!Number.isFinite(item.weight) || item.weight <= 0) {
        setResultMessage(
          `Invalid input: item ${item.id} has weight ${item.weight}. Weight must be a positive integer.`
        );
        return;
      }
      if (!Number.isFinite(item.value) || item.value < 0) {
        setResultMessage(
          `Invalid input: item ${item.id} has value ${item.value}. Value must be a non-negative number.`
        );
        return;
      }
    }

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(items, capacity);
    setSteps(generatedSteps);
    setCurrentStepIndex(0);

    for (let i = 0; i < generatedSteps.length; i += 1) {
      if (cancelRef.current || runIdRef.current !== runId) return;

      while (pauseRef.current) {
        await speedSleep(100);
        if (cancelRef.current || runIdRef.current !== runId) return;
      }

      setCurrentStepIndex(i);
      const step = generatedSteps[i];
      setComparisons(step.comparisons);
      setTableCellsFilled(step.tableCellsFilled);
      setMaxValue(step.dpTable[items.length]?.[capacity]?.value ?? 0);
      setSelectedItems(step.selectedItems);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        const tw = step.selectedItems.reduce(
          (sum, id) => sum + items.find((it) => it.id === id)!.weight,
          0
        );
        setTotalWeight(tw);
        setResultMessage(
          `0/1 Knapsack complete. Maximum value = ${step.dpTable[items.length][capacity].value}. Selected items: ${step.selectedItems.join(", ") || "none"}. Total weight = ${tw}/${capacity}.`
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
    }

    setAlgorithmState("idle");
  }, [items, capacity, isLocked, speed, resetVisualizer, inputError, capacityError]);

  const handlePause = useCallback(() => {
    if (algorithmState === "running") {
      setAlgorithmState("paused");
      pauseRef.current = true;
    }
  }, [algorithmState]);

  const handleResume = useCallback(() => {
    if (algorithmState === "paused") {
      setAlgorithmState("running");
      pauseRef.current = false;
    }
  }, [algorithmState]);

  const handleStepForward = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.min(currentStepIndex + 1, steps.length - 1);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setTableCellsFilled(step.tableCellsFilled);
    setMaxValue(step.dpTable[items.length]?.[capacity]?.value ?? 0);
    setSelectedItems(step.selectedItems);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      const tw = step.selectedItems.reduce(
        (sum, id) => sum + items.find((it) => it.id === id)!.weight,
        0
      );
      setTotalWeight(tw);
      setResultMessage(
        `0/1 Knapsack complete. Maximum value = ${step.dpTable[items.length][capacity].value}. Selected items: ${step.selectedItems.join(", ") || "none"}. Total weight = ${tw}/${capacity}.`
      );
    } else {
      setAlgorithmState("idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState, items, capacity]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setTableCellsFilled(step.tableCellsFilled);
    setMaxValue(step.dpTable[items.length]?.[capacity]?.value ?? 0);
    setSelectedItems(step.selectedItems);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, items, capacity]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleItemInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setRawItemsInput(raw);
    if (raw.trim() === "") {
      setItems([]);
      setSelectedItems([]);
      setInputError("Add at least one item (e.g. A:60:10).");
      resetVisualizer();
      return;
    }
    const parts = raw.split(",").map((s) => s.trim()).filter((s) => s !== "");
    try {
      const newItems: KnapsackItem[] = parts.map((part) => {
        const segments = part.split(":").map((s) => s.trim());
        if (segments.length !== 3) {
          throw new Error(`Invalid item "${part}". Expected id:value:weight.`);
        }
        const [id, valueStr, weightStr] = segments;
        const value = Number(valueStr);
        const weight = Number(weightStr);
        if (!id || valueStr === "" || weightStr === "" || Number.isNaN(value) || Number.isNaN(weight)) {
          throw new Error(`Invalid item "${part}". Expected id:value:weight.`);
        }
        if (!Number.isFinite(value) || value < 0) {
          throw new Error(`Item "${id}" must have a non-negative value.`);
        }
        if (!Number.isInteger(weight) || weight <= 0) {
          throw new Error(`Item "${id}" must have a positive integer weight.`);
        }
        return { id, value, weight };
      });
      const seenIds = new Set<string>();
      for (const item of newItems) {
        if (seenIds.has(item.id)) {
          throw new Error(`Duplicate item id "${item.id}". Each item must have a unique id.`);
        }
        seenIds.add(item.id);
      }
      setItems(newItems);
      setSelectedItems((prev) =>
        prev.filter((id) => newItems.some((item) => item.id === id))
      );
      setInputError(null);
      resetVisualizer();
    } catch (err) {
      setInputError(
        err instanceof Error ? err.message : "Invalid item format. Use id:value:weight."
      );
    }
  };

  const handleCapacityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setRawCapacityInput(raw);
    if (raw.trim() === "") {
      setCapacityError("Capacity is required and must be a non-negative integer.");
      return;
    }
    const val = Number(raw);
    if (!Number.isInteger(val) || val < 0) {
      setCapacityError("Capacity must be a non-negative integer.");
      return;
    }
    setCapacity(val);
    setCapacityError(null);
    resetVisualizer();
  };

  const addItem = useCallback(() => {
    if (isLocked) return;
    const existingIds = new Set(items.map((it) => it.id));
    let nextId = String.fromCharCode(65 + items.length % 26);
    let suffix = 1;
    while (existingIds.has(nextId)) {
      nextId = `Item${suffix}`;
      suffix += 1;
    }
    const newItem: KnapsackItem = { id: nextId, value: 10, weight: 5 };
    const nextItems = [...items, newItem];
    setItems(nextItems);
    setRawItemsInput(nextItems.map((it) => `${it.id}:${it.value}:${it.weight}`).join(", "));
    setInputError(null);
    resetVisualizer();
  }, [isLocked, items, resetVisualizer]);

  const removeItem = useCallback(
    (id: string) => {
      const nextItems = items.filter((it) => it.id !== id);
      setItems(nextItems);
      setRawItemsInput(nextItems.map((it) => `${it.id}:${it.value}:${it.weight}`).join(", "));
      setSelectedItems((prev) => prev.filter((itemId) => itemId !== id));
      setInputError(null);
      resetVisualizer();
    },
    [items, resetVisualizer]
  );

  const currentDpTable = currentStep?.dpTable ?? [];
  const maxVal = currentDpTable[items.length]?.[capacity]?.value ?? 0;
  const tw = selectedItems.reduce(
    (sum, id) => sum + (items.find((it) => it.id === id)?.weight ?? 0),
    0
  );

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            0/1 Knapsack Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Maximize total value in a knapsack of limited capacity using Dynamic Programming. Each item
            can be selected at most once.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="text"
              value={rawItemsInput}
              onChange={handleItemInputChange}
              disabled={isLocked}
              placeholder="e.g. A:60:10, B:100:20, C:120:30"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring disabled:opacity-60"
              title="Comma-separated id:value:weight triples"
            />
            <input
              type="number"
              min={0}
              step={1}
              value={rawCapacityInput}
              onChange={handleCapacityChange}
              disabled={isLocked}
              placeholder="Capacity"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring disabled:opacity-60"
            />
            <div className="flex gap-2">
              <button
                onClick={handleGenerateRandomItems}
                disabled={isLocked}
                className={cn(
                  "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                  isLocked
                    ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                    : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                )}
              >
                <Shuffle className="mr-1 inline h-4 w-4" /> Random Items
              </button>
              <button
                onClick={addItem}
                disabled={isLocked || items.length >= 10}
                className={cn(
                  "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                  isLocked || items.length >= 10
                    ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                    : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                )}
              >
                <Plus className="mr-1 inline h-4 w-4" /> Add Item
              </button>
            </div>
          </div>
          {(inputError || capacityError) && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
            >
              {inputError || capacityError}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Items</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Count: {items.length}
              </div>
            </div>

            <div className="mt-4 max-h-64 overflow-y-auto">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <div key={item.id} className="p-3 rounded border border-[#D8CCA3] bg-[#F1E8C7]">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-semibold text-[#4B5320]">{item.id}</span>
                      <span className="text-xs font-mono text-[#556B2F]">v={item.value}, w={item.weight}</span>
                    </div>
                    <div className="w-full h-2 bg-[#D8CCA3] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#7D8F3B]"
                        style={{ width: `${Math.min((item.value / 100) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {items.length > 0 && (
                <div className="mt-2 flex gap-2">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => removeItem(item.id)}
                      className="text-xs rounded border border-[#D8CCA3] bg-[#F1E8C7] px-2 py-1 text-[#556B2F] hover:bg-[#E9DFBA]"
                    >
                      Remove
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">DP Table</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Cells: {tableCellsFilled}
              </div>
            </div>

            <div className="mt-4 max-h-64 overflow-y-auto">
              {currentStep ? (
                <div className="overflow-x-auto">
                  <table className="border-collapse text-xs">
                    <thead>
                      <tr>
                        <th className="border border-[#D8CCA3] bg-[#F1E8C7] px-2 py-1 text-[#4B5320] font-semibold">
                          i \\ w
                        </th>
                        {[...Array(currentStep.capacity + 1).keys()].map((w) => (
                          <th
                            key={w}
                            className="border border-[#D8CCA3] bg-[#F1E8C7] px-2 py-1 text-[#4B5320] font-semibold text-center w-8"
                          >
                            {w}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {currentStep.dpTable.map((row, i) => (
                        <tr key={i}>
                          <th
                            className="border border-[#D8CCA3] bg-[#F1E8C7] px-2 py-1 text-[#4B5320] font-semibold text-center w-8"
                          >
                            {i}
                          </th>
                          {row.map((cell, w) => {
                            const isCurrent =
                              currentStep.currentItem === i && currentStep.currentCapacity === w;
                            const isChosen =
                              currentStep.chosenCandidate === "include" &&
                              currentStep.currentItem === i &&
                              currentStep.currentCapacity === w;
                            const isExclude =
                              currentStep.chosenCandidate === "exclude" &&
                              currentStep.currentItem === i &&
                              currentStep.currentCapacity === w;
                            const isBacktrackSelected =
                              currentStep.backtracking &&
                              currentStep.backtrackItem === i &&
                              currentStep.backtrackCapacity === w &&
                              currentStep.selectedItems.includes(items[i - 1]?.id ?? "");
                            return (
                              <td
                                key={w}
                                className={cn(
                                  "border border-[#D8CCA3] px-2 py-1 text-center w-8 text-mono",
                                  isCurrent
                                    ? "bg-[#AAB76A] text-[#ffffff] font-bold"
                                    : isChosen
                                      ? "bg-[#4B5320] text-[#ffffff] font-bold"
                                      : isExclude
                                        ? "bg-[#FED66A] text-[#4B5320]"
                                        : isBacktrackSelected
                                          ? "bg-[#7D8F3B] text-[#ffffff]"
                                          : cell.included
                                            ? "bg-[#F1E8C7] text-[#4B5320]"
                                            : "bg-transparent text-[#556B2F]"
                                )}
                              >
                                {cell.value}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-[#556B2F]">No DP table yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-[#4B5320]">Controls</h3>
            </div>
            <div className="mt-4">
              <AlgorithmControls
                startDisabled={isLocked || algorithmState === "completed"}
                pauseDisabled={!isRunning}
                resumeDisabled={!isPaused}
                resetDisabled={algorithmState === "idle" && steps.length === 0}
                stepBackDisabled={steps.length === 0 || currentStepIndex === 0 || isRunning}
                stepForwardDisabled={
                  steps.length === 0 || currentStepIndex >= steps.length - 1 || isRunning
                }
                speedDisabled={isLocked}
                speed={speed}
                onStart={handleRun}
                onPause={handlePause}
                onResume={handleResume}
                onReset={handleReset}
                onStepBack={handleStepBack}
                onStepForward={handleStepForward}
                onSpeedChange={setSpeed}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Statistics</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Comparisons
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{comparisons}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Table Cells
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{tableCellsFilled}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Max Value
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{maxValue}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Total Weight
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{tw}/{capacity}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Selected Items
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{selectedItems.length}</p>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-3xl border border-[#D8CCA3] bg-[#4B5320] p-6 text-[#F7F1DD] shadow-[0_10px_30px_rgba(75,83,32,0.2)]">
            <h3 className="text-lg font-semibold text-[#AAB76A]">Pseudocode</h3>
            <div className="mt-3 space-y-1 overflow-x-auto font-mono text-sm leading-6 text-[#F7F1DD]/95">
              {pseudocode.map((line, index) => {
                const isActive = currentStep?.pseudocodeLine === line;
                return (
                  <p
                    key={`pseudocode-${index}`}
                    className={cn(
                      "px-2 py-1 rounded",
                      isActive ? "bg-[#AAB76A] text-[#4B5320] font-bold" : "bg-transparent text-[#F7F1DD]/90"
                    )}
                  >
                    {line}
                  </p>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Complexity</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Time complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n × W)</p>
                <p className="mt-1 text-xs text-[#7A8650]">
                  n = items, W = capacity
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space complexity
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n × W)</p>
                <p className="mt-1 text-xs text-[#7A8650]">DP table storage</p>
              </div>
            </div>
          </div>
          {(inputError || capacityError) && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
            >
              {inputError || capacityError}
            </div>
          )}
        </section>

        {currentStep && (
          <StepExplanationCard
            operation={
              currentStep.result === "completed"
                ? "0/1 Knapsack Complete"
                : currentStep.backtracking
                  ? "Backtrack Selected Items"
                  : "Fill DP Table Cell (Include vs Exclude)"
            }
            why="Each cell dp[i][w] compares skipping item i against taking it plus the best value from remaining capacity."
            details={[
              currentStep.explanation,
              `Cells filled = ${currentStep.tableCellsFilled}, comparisons = ${currentStep.comparisons}.`,
            ]}
            stateLabel="Selected items so far"
            stateValue={currentStep.selectedItems.length > 0 ? currentStep.selectedItems.join(", ") : "None yet"}
            nextStep={
              currentStep.result === "completed"
                ? "Optimal subset and maximum value are finalized."
                : "Advance to the next capacity/item subproblem or backtrack step."
            }
            timeComplexity="O(n · W)"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        {selectedItems.length > 0 && (
          <div className="mt-6 rounded-xl border border-[#4B5320] bg-[#F7F1DD]/30 p-4">
            <h3 className="text-lg font-semibold text-[#4B5320]">Selected Items</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedItems.map((id) => {
                const item = items.find((it) => it.id === id);
                if (!item) return null;
                return (
                  <div
                    key={id}
                    className="flex justify-between items-center p-2 rounded border border-[#4B5320] bg-[#4B5320]/10"
                  >
                    <span className="text-sm font-medium text-[#4B5320]">{item.id}</span>
                    <span className="text-sm font-mono text-[#556B2F]">
                      v={item.value}, w={item.weight}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-sm text-[#556B2F]">
              Total weight: {tw}/{capacity}
            </p>
          </div>
        )}

        <BeginnerGuidePanel guide={GREEDY_DP_BEGINNER_GUIDES["knapsack"]} />
      </div>
    </main>
  );
}
