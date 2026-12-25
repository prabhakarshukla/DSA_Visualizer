"use client";

import Link from "next/link";
import { Plus, RefreshCcw, Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { GREEDY_DP_BEGINNER_GUIDES } from "@/lib/learning/greedy-dp";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { ItemBarCanvas } from "@/components/item-bar-canvas";
import type { CellState } from "@/components/array-visualizer/types";
import { cn, pseudoRandom } from "@/lib/utils";

const defaultItems: KnapsackItem[] = [
  { id: "A", value: 60, weight: 10, ratio: 6 },
  { id: "B", value: 100, weight: 20, ratio: 5 },
  { id: "C", value: 120, weight: 30, ratio: 4 },
];

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type KnapsackItem = {
  id: string;
  value: number;
  weight: number;
  ratio: number; // value / weight, Infinity for zero weight
};

type KnapsackStep = {
  items: KnapsackItem[]; // items in current processing order (sorted during select phase)
  currentItemIndex: number | null; // index in items array being processed
  cellStates: Record<number, CellState>; // highlight states for item visualization
  knapsackWeight: number;
  knapsackValue: number;
  fractionTaken: number; // 0 to 1 for current item
  selectedItems: Record<string, number>; // item id -> fraction taken (0 to 1)
  phase: "sort" | "select" | "fraction" | "complete";
  comparisons: number;
  itemsProcessed: number;
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: items, capacity",
  "for each item:",
  "    ratio = value / weight",
  "sort items by ratio descending",
  "totalWeight = 0",
  "totalValue = 0",
  "for each item in sorted order:",
  "    if totalWeight + item.weight <= capacity:",
  "        take whole item",
  "    else:",
  "        fraction = (capacity - totalWeight) / item.weight",
  "        take fraction of item",
  "        break",
  "return totalValue",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "for each item:",
  1: "    ratio = value / weight",
  2: "sort items by ratio descending",
  3: "totalWeight = 0",
  4: "totalValue = 0",
  5: "for each item in sorted order:",
  6: "    if totalWeight + item.weight <= capacity:",
  7: "        take whole item",
  8: "    else:",
  9: "        fraction = (capacity - totalWeight) / item.weight",
  10: "        take fraction of item",
  11: "        break",
  12: "return totalValue",
};

function generateSteps(items: KnapsackItem[], capacity: number): KnapsackStep[] {
  const steps: KnapsackStep[] = [];
  let stepIndex = 0;

  const addStep = ({
    items: stepItems,
    currentItemIndex,
    knapsackWeight,
    knapsackValue,
    fractionTaken,
    selectedItems,
    phase,
    comparisons,
    itemsProcessed,
    explanation,
    pseudocodeLine,
    result,
  }: {
    items: KnapsackItem[];
    currentItemIndex: number | null;
    knapsackWeight: number;
    knapsackValue: number;
    fractionTaken: number;
    selectedItems: Record<string, number>;
    phase: "sort" | "select" | "fraction" | "complete";
    comparisons: number;
    itemsProcessed: number;
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    const cellStates: Record<number, CellState> = {};
    if (currentItemIndex !== null) {
      cellStates[currentItemIndex] = "active";
    }
    steps.push({
      items: [...stepItems],
      currentItemIndex,
      cellStates,
      knapsackWeight,
      knapsackValue,
      fractionTaken,
      selectedItems: { ...selectedItems },
      phase,
      comparisons,
      itemsProcessed,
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
      currentItemIndex: null,
      knapsackWeight: 0,
      knapsackValue: 0,
      fractionTaken: 0,
      selectedItems: {},
      phase: "complete",
      comparisons: 0,
      itemsProcessed: 0,
      explanation: "No items to process. Knapsack is empty.",
      pseudocodeLine: "return totalValue",
      result: "completed",
    });
    return steps;
  }

  // Validate capacity
  if (capacity <= 0) {
    addStep({
      items: [...items],
      currentItemIndex: null,
      knapsackWeight: 0,
      knapsackValue: 0,
      fractionTaken: 0,
      selectedItems: {},
      phase: "complete",
      comparisons: 0,
      itemsProcessed: 0,
      explanation: `Capacity is ${capacity}. No items can be selected.`,
      pseudocodeLine: "return totalValue",
      result: "completed",
    });
    return steps;
  }

  // Validate weights: reject negative weights as a safety net
  for (const item of items) {
    if (item.weight < 0) {
      addStep({
        items: [...items],
        currentItemIndex: null,
        knapsackWeight: 0,
        knapsackValue: 0,
        fractionTaken: 0,
        selectedItems: {},
        phase: "complete",
        comparisons: 0,
        itemsProcessed: 0,
        explanation: `Invalid input: item ${item.id} has negative weight (${item.weight}). Negative weights are not allowed.`,
        pseudocodeLine: "return totalValue",
        result: "completed",
      });
      return steps;
    }
  }

  // Compute ratios
  const withRatios: KnapsackItem[] = items.map((item) => ({
    ...item,
    ratio: item.weight === 0 ? Infinity : item.value / item.weight,
  }));

  // Initial state
  addStep({
    items: [...withRatios],
    currentItemIndex: null,
    knapsackWeight: 0,
    knapsackValue: 0,
    fractionTaken: 0,
    selectedItems: {},
    phase: "sort",
    comparisons: 0,
    itemsProcessed: 0,
    explanation: "Computing value/weight ratios for all items.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  // Sort by ratio descending using insertion sort (for visualization)
  // Zero-weight positive-value items go first (Infinity ratio)
  // Stable sort: equal ratios preserve original input order
  const sorted = [...withRatios];
  let totalComparisons = 0;

  addStep({
    items: [...sorted],
    currentItemIndex: null,
    knapsackWeight: 0,
    knapsackValue: 0,
    fractionTaken: 0,
    selectedItems: {},
    phase: "sort",
    comparisons: totalComparisons,
    itemsProcessed: 0,
    explanation: "Sorting items by value/weight ratio descending.",
    pseudocodeLine: pseudocodeLineByStep[2],
    result: "running",
  });

  for (let i = 1; i < sorted.length; i += 1) {
    const key = sorted[i];
    let j = i - 1;

    // Show comparison state
    totalComparisons += 1;
    const compareStates: Record<number, "default" | "comparing" | "active" | "sorted" | "swapping"> = {};
    compareStates[j] = "comparing";
    compareStates[j + 1] = "comparing";

    addStep({
      items: [...sorted],
      currentItemIndex: j + 1,
      knapsackWeight: 0,
      knapsackValue: 0,
      fractionTaken: 0,
      selectedItems: {},
      phase: "sort",
      comparisons: totalComparisons,
      itemsProcessed: 0,
      explanation: `Comparing ratio of item ${sorted[j + 1].id} (${sorted[j + 1].ratio.toFixed(2)}) with item ${sorted[j].id} (${sorted[j].ratio.toFixed(2)}).`,
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "running",
    });

    while (j >= 0 && sorted[j].ratio < key.ratio) {
      totalComparisons += 1;
      sorted[j + 1] = sorted[j];
      j -= 1;

      const swapStates: Record<number, "default" | "comparing" | "active" | "sorted" | "swapping"> = {};
      swapStates[j + 1] = "swapping";
      if (j + 2 < sorted.length) swapStates[j + 2] = "swapping";

      addStep({
        items: [...sorted],
        currentItemIndex: j + 1,
        knapsackWeight: 0,
        knapsackValue: 0,
        fractionTaken: 0,
        selectedItems: {},
        phase: "sort",
        comparisons: totalComparisons,
        itemsProcessed: 0,
        explanation: `Moving item ${sorted[j + 1].id} to make room for higher-ratio item ${key.id}.`,
        pseudocodeLine: pseudocodeLineByStep[2],
        result: "running",
      });
    }

    sorted[j + 1] = key;

    const placedStates: Record<number, "default" | "comparing" | "active" | "sorted" | "swapping"> = {};
    placedStates[j + 1] = "active";

    addStep({
      items: [...sorted],
      currentItemIndex: j + 1,
      knapsackWeight: 0,
      knapsackValue: 0,
      fractionTaken: 0,
      selectedItems: {},
      phase: "sort",
      comparisons: totalComparisons,
      itemsProcessed: 0,
      explanation: `Placed item ${key.id} at position ${j + 1}.`,
      pseudocodeLine: pseudocodeLineByStep[2],
      result: "running",
    });
  }

  // Sorting complete
  addStep({
    items: [...sorted],
    currentItemIndex: null,
    knapsackWeight: 0,
    knapsackValue: 0,
    fractionTaken: 0,
    selectedItems: {},
    phase: "select",
    comparisons: totalComparisons,
    itemsProcessed: 0,
    explanation: "Sorting complete. Items are ordered by value/weight ratio descending.",
    pseudocodeLine: pseudocodeLineByStep[5],
    result: "running",
  });

  // Selection phase
  let knapsackWeight = 0;
  let knapsackValue = 0;
  const selectedItems: Record<string, number> = {};
  let itemsProcessed = 0;

  for (let i = 0; i < sorted.length; i += 1) {
    const item = sorted[i];
    itemsProcessed += 1;

    // Skip zero or negative value items (cannot improve objective)
    if (item.value <= 0) {
      addStep({
        items: [...sorted],
        currentItemIndex: i,
        knapsackWeight,
        knapsackValue,
        fractionTaken: 0,
        selectedItems: { ...selectedItems },
        phase: "select",
        comparisons: totalComparisons,
        itemsProcessed,
        explanation: `Skipping item ${item.id}: non-positive value (${item.value}) cannot improve objective.`,
        pseudocodeLine: pseudocodeLineByStep[6],
        result: "running",
      });
      continue;
    }

    // Check if item fits entirely
    if (knapsackWeight + item.weight <= capacity) {
      // Take whole item
      selectedItems[item.id] = 1;
      knapsackWeight += item.weight;
      knapsackValue += item.value;

      addStep({
        items: [...sorted],
        currentItemIndex: i,
        knapsackWeight,
        knapsackValue,
        fractionTaken: 1,
        selectedItems: { ...selectedItems },
        phase: "select",
        comparisons: totalComparisons,
        itemsProcessed,
        explanation: `Taking whole item ${item.id} (value=${item.value}, weight=${item.weight}).`,
        pseudocodeLine: pseudocodeLineByStep[7],
        result: "running",
      });
    } else if (item.weight > 0) {
      // Take fraction of item
      const remainingCapacity = capacity - knapsackWeight;
      const fraction = remainingCapacity / item.weight;
      const fractionalValue = fraction * item.value;

      selectedItems[item.id] = fraction;
      knapsackWeight = capacity;
      knapsackValue += fractionalValue;

      addStep({
        items: [...sorted],
        currentItemIndex: i,
        knapsackWeight,
        knapsackValue,
        fractionTaken: fraction,
        selectedItems: { ...selectedItems },
        phase: "fraction",
        comparisons: totalComparisons,
        itemsProcessed,
        explanation: `Taking fraction ${fraction.toFixed(3)} of item ${item.id} (value=${fractionalValue.toFixed(2)}, remaining capacity=${remainingCapacity}).`,
        pseudocodeLine: pseudocodeLineByStep[9],
        result: "running",
      });

      // Capacity is now full
      break;
    }
    // If weight is 0 and value > 0, ratio is Infinity, so it was already sorted first
    // and knapsackWeight + 0 <= capacity is always true, so we take it whole above
  }

  // Final state
  const utilization = ((knapsackWeight / capacity) * 100).toFixed(1);
  addStep({
    items: [...sorted],
    currentItemIndex: null,
    knapsackWeight,
    knapsackValue,
    fractionTaken: 0,
    selectedItems: { ...selectedItems },
    phase: "complete",
    comparisons: totalComparisons,
    itemsProcessed,
    explanation: `Knapsack full. Total value = ${knapsackValue.toFixed(2)}, total weight = ${knapsackWeight}/${capacity} (${utilization}%).`,
    pseudocodeLine: pseudocodeLineByStep[12],
    result: "completed",
  });

  return steps;
}

function formatItemId(index: number): string {
  return index < 26 ? String.fromCharCode(65 + index) : `Item${index + 1}`;
}

export default function FractionalKnapsackPage() {
  const [items, setItems] = useState<KnapsackItem[]>(defaultItems);
  const [rawItemsInput, setRawItemsInput] = useState<string>(() =>
    defaultItems.map((it) => `${it.value}:${it.weight}`).join(", ")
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
  const [knapsackWeight, setKnapsackWeight] = useState(0);
  const [knapsackValue, setKnapsackValue] = useState(0);
  const [itemsProcessed, setItemsProcessed] = useState(0);
  const [fractionTaken, setFractionTaken] = useState(0);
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
    setKnapsackWeight(0);
    setKnapsackValue(0);
    setItemsProcessed(0);
    setFractionTaken(0);
    setResultMessage(null);
  }, []);

  const handleGenerateRandomItems = useCallback(() => {
    if (isLocked) return;
    const count = 4 + Math.floor(pseudoRandom(Date.now()) * 4); // 4-7 items
    const newItems: KnapsackItem[] = [];
    for (let i = 0; i < count; i += 1) {
      const id = formatItemId(i);
      const value = 10 + Math.floor(pseudoRandom(i * 7 + 1) * 90); // 10-100
      const weight = 1 + Math.floor(pseudoRandom(i * 13 + 2) * 30); // 1-30
      newItems.push({ id, value, weight, ratio: value / weight });
    }
    const nextCapacity = 30 + Math.floor(pseudoRandom(Date.now() + 1) * 40); // 30-70
    setItems(newItems);
    setRawItemsInput(newItems.map((it) => `${it.value}:${it.weight}`).join(", "));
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
    if (capacity <= 0) {
      setResultMessage("Capacity must be positive.");
      return;
    }

    // Reject negative weights before playback
    for (const item of items) {
      if (item.weight < 0) {
        setResultMessage(
          `Invalid input: item ${item.id} has negative weight (${item.weight}). Negative weights are not allowed.`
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
      setKnapsackWeight(step.knapsackWeight);
      setKnapsackValue(step.knapsackValue);
      setItemsProcessed(step.itemsProcessed);
      setFractionTaken(step.fractionTaken);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          `Knapsack full. Total value = ${step.knapsackValue.toFixed(2)}, total weight = ${step.knapsackWeight}/${capacity}.`
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
      if (cancelRef.current || runIdRef.current !== runId) return;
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
    setKnapsackWeight(step.knapsackWeight);
    setKnapsackValue(step.knapsackValue);
    setItemsProcessed(step.itemsProcessed);
    setFractionTaken(step.fractionTaken);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        `Knapsack full. Total value = ${step.knapsackValue.toFixed(2)}, total weight = ${step.knapsackWeight}/${capacity}.`
      );
    } else {
      setAlgorithmState("idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState, capacity]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setKnapsackWeight(step.knapsackWeight);
    setKnapsackValue(step.knapsackValue);
    setItemsProcessed(step.itemsProcessed);
    setFractionTaken(step.fractionTaken);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleItemInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setRawItemsInput(raw);
    if (raw.trim() === "") {
      setItems([]);
      setInputError("Add at least one item (e.g. 60:10, 100:20).");
      resetVisualizer();
      return;
    }
    const parts = raw.split(",").map((s) => s.trim()).filter((s) => s !== "");
    try {
      const newItems: KnapsackItem[] = parts.map((part, i) => {
        const segments = part.split(":").map((s) => s.trim());
        if (segments.length !== 2) {
          throw new Error(`Invalid item "${part}". Expected value:weight.`);
        }
        const [valueStr, weightStr] = segments;
        const value = Number(valueStr);
        const weight = Number(weightStr);
        if (valueStr === "" || weightStr === "" || Number.isNaN(value) || Number.isNaN(weight)) {
          throw new Error(`Invalid item "${part}". Expected value:weight.`);
        }
        if (!Number.isFinite(value) || value < 0) {
          throw new Error(`Item "${part}" must have a non-negative value.`);
        }
        if (!Number.isFinite(weight) || weight <= 0) {
          throw new Error(`Item "${part}" must have a strictly positive weight.`);
        }
        return {
          id: formatItemId(i),
          value,
          weight,
          ratio: value / weight,
        };
      });
      setItems(newItems);
      setInputError(null);
      resetVisualizer();
    } catch (err) {
      setInputError(
        err instanceof Error ? err.message : "Invalid item format. Use value:weight."
      );
    }
  };

  const handleCapacityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setRawCapacityInput(raw);
    if (raw.trim() === "") {
      setCapacityError("Capacity is required and must be a positive number.");
      return;
    }
    const val = Number(raw);
    if (!Number.isFinite(val) || val <= 0) {
      setCapacityError("Capacity must be a positive number.");
      return;
    }
    setCapacity(val);
    setCapacityError(null);
    resetVisualizer();
  };

  const selectedItems = currentStep?.selectedItems ?? {};
  const utilization = capacity > 0 ? ((knapsackWeight / capacity) * 100).toFixed(1) : "0.0";

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Fractional Knapsack Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Maximize total value in a knapsack of limited capacity. Items can be taken fractionally
            when the remaining capacity is insufficient for a whole item.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="text"
              value={rawItemsInput}
              onChange={handleItemInputChange}
              disabled={isLocked}
              placeholder="e.g. 60:10, 100:20, 120:30"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring disabled:opacity-60"
              title="Comma-separated value:weight pairs"
            />
            <input
              type="number"
              min={1}
              step="any"
              value={rawCapacityInput}
              onChange={handleCapacityChange}
              disabled={isLocked}
              placeholder="Capacity"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring disabled:opacity-60"
            />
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

            <div className="mt-4">
              <ItemBarCanvas
                items={currentStep?.items ?? items}
                getLabel={(item) => `${item.id} (v=${item.value}, w=${item.weight})`}
                getValue={(item) => item.ratio}
                getMaxValue={() => {
                  const ratios = (currentStep?.items ?? items).map((it) => it.ratio);
                  return ratios.length > 0 ? Math.max(...ratios.filter((r) => r !== Infinity)) : 1;
                }}
                cellStates={currentStep?.cellStates ?? {}}
                className="max-h-64 overflow-y-auto"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h3 className="text-lg font-semibold text-[#4B5320]">Controls</h3>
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
                  Total Value
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{knapsackValue.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Total Weight
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">
                  {knapsackWeight}/{capacity}
                </p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Utilization
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{utilization}%</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Items Processed
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{itemsProcessed}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Comparisons
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{comparisons}</p>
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
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Time</p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n log n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Sort dominates</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Space</p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Item storage</p>
              </div>
            </div>
          </div>
        </section>

        {currentStep && (
          <StepExplanationCard
            operation={
              currentStep.result === "completed"
                ? "Fractional Knapsack Complete"
                : "Evaluate Highest Value/Weight Item"
            }
            why="Taking the highest value-per-unit-weight item first maximizes total value when items can be split."
            details={[
              currentStep.explanation,
              `Packed weight = ${currentStep.knapsackWeight}/${capacity}, total value = ${currentStep.knapsackValue.toFixed(2)}.`,
            ]}
            nextStep={
              currentStep.result === "completed"
                ? "Knapsack capacity is filled or all items processed."
                : "Inspect the next highest-ratio item."
            }
            timeComplexity="O(n log n)"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        <div className="mt-6 rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] p-4">
          <h3 className="text-lg font-semibold text-[#4B5320]">Selected Items</h3>
          <div className="mt-3 space-y-2">
            {Object.entries(selectedItems).map(([id, fraction]) => {
              const item = items.find((it) => it.id === id);
              if (!item) return null;
              const itemValue = (item.value * fraction).toFixed(2);
              const itemWeight = (item.weight * fraction).toFixed(2);
              return (
                <div key={id} className="flex justify-between items-center p-2 rounded border border-[#D8CCA3] bg-[#F1E8C7]">
                  <span className="text-sm font-medium text-[#4B5320]">
                    {item.id} × {fraction === 1 ? "whole" : fraction.toFixed(3)}
                  </span>
                  <span className="text-sm font-mono text-[#556B2F]">
                    value={itemValue}, weight={itemWeight}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <BeginnerGuidePanel guide={GREEDY_DP_BEGINNER_GUIDES["fractional-knapsack"]} />
      </div>
    </main>
  );
}
