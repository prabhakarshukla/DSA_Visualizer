"use client";

import Link from "next/link";
import { Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { GREEDY_DP_BEGINNER_GUIDES } from "@/lib/learning/greedy-dp";
import { useCallback, useMemo, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { ItemBarCanvas } from "@/components/item-bar-canvas";
import type { CellState } from "@/components/array-visualizer/types";
import { cn } from "@/lib/utils";
import { pseudoRandom } from "@/lib/utils";

const defaultJobs: Job[] = [
  { id: "a", deadline: 2, profit: 100 },
  { id: "b", deadline: 1, profit: 19 },
  { id: "c", deadline: 2, profit: 27 },
  { id: "d", deadline: 1, profit: 25 },
  { id: "e", deadline: 3, profit: 15 },
];

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type Job = {
  id: string;
  deadline: number;
  profit: number;
};

type SlotAssignment = {
  slotIndex: number;
  jobId: string;
  profit: number;
};

type JobSchedulingStep = {
  jobs: Job[]; // jobs sorted by profit descending
  slots: (string | null)[]; // slot -> job id or null
  currentJobIndex: number | null; // index in jobs array being processed
  scheduledJobs: string[]; // job ids that are scheduled
  skippedJobs: string[]; // job ids that were skipped
  totalProfit: number;
  scheduledCount: number;
  skippedCount: number;
  phase: "sort" | "schedule" | "skip" | "complete";
  comparisons: number;
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: jobs, each with deadline and profit",
  "Sort jobs by descending profit",
  "maxSlot = min(max deadline, number of jobs)",
  "slots = array of maxSlot empty slots",
  "totalProfit = 0",
  "for each job in sorted order:",
  "    if job.deadline <= 0 or job.profit <= 0:",
  "        skip job",
  "    slot = find latest available slot <= job.deadline",
  "    if slot found:",
  "        assign job to slot",
  "        totalProfit += job.profit",
  "    else:",
  "        skip job",
  "return totalProfit",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "Sort jobs by descending profit",
  1: "maxSlot = min(max deadline, number of jobs)",
  2: "slots = array of maxSlot empty slots",
  3: "totalProfit = 0",
  4: "for each job in sorted order:",
  5: "    if job.deadline <= 0 or job.profit <= 0:",
  6: "        skip job",
  7: "    slot = find latest available slot <= job.deadline",
  8: "    if slot found:",
  9: "        assign job to slot",
  10: "        totalProfit += job.profit",
  11: "    else:",
  12: "        skip job",
  13: "return totalProfit",
};

function generateSteps(jobs: Job[]): JobSchedulingStep[] {
  const steps: JobSchedulingStep[] = [];
  let stepIndex = 0;

  const addStep = ({
    jobs: stepJobs,
    slots,
    currentJobIndex,
    scheduledJobs,
    skippedJobs,
    totalProfit,
    scheduledCount,
    skippedCount,
    phase,
    comparisons,
    explanation,
    pseudocodeLine,
    result,
  }: {
    jobs: Job[];
    slots: (string | null)[];
    currentJobIndex: number | null;
    scheduledJobs: string[];
    skippedJobs: string[];
    totalProfit: number;
    scheduledCount: number;
    skippedCount: number;
    phase: "sort" | "schedule" | "skip" | "complete";
    comparisons: number;
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      jobs: [...stepJobs],
      slots: [...slots],
      currentJobIndex,
      scheduledJobs: [...scheduledJobs],
      skippedJobs: [...skippedJobs],
      totalProfit,
      scheduledCount,
      skippedCount,
      phase,
      comparisons,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Handle empty input
  if (jobs.length === 0) {
    addStep({
      jobs: [],
      slots: [],
      currentJobIndex: null,
      scheduledJobs: [],
      skippedJobs: [],
      totalProfit: 0,
      scheduledCount: 0,
      skippedCount: 0,
      phase: "complete",
      comparisons: 0,
      explanation: "No jobs to process. Total profit = 0.",
      pseudocodeLine: "return totalProfit",
      result: "completed",
    });
    return steps;
  }

  // Initial state
  addStep({
    jobs: [...jobs],
    slots: [],
    currentJobIndex: null,
    scheduledJobs: [],
    skippedJobs: [],
    totalProfit: 0,
    scheduledCount: 0,
    skippedCount: 0,
    phase: "sort",
    comparisons: 0,
    explanation: "Computing job sorting by profit descending.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  // Sort by profit descending using insertion sort (for visualization)
  // Stable sort: equal profits preserve original input order
  const sorted = [...jobs];
  let totalComparisons = 0;

  addStep({
    jobs: [...sorted],
    slots: [],
    currentJobIndex: null,
    scheduledJobs: [],
    skippedJobs: [],
    totalProfit: 0,
    scheduledCount: 0,
    skippedCount: 0,
    phase: "sort",
    comparisons: totalComparisons,
    explanation: "Sorting jobs by profit descending.",
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
  });

  for (let i = 1; i < sorted.length; i += 1) {
    const key = sorted[i];
    let j = i - 1;

    totalComparisons += 1;
    const compareStates: Record<number, string> = {};
    compareStates[j] = "comparing";
    compareStates[j + 1] = "comparing";

    addStep({
      jobs: [...sorted],
      slots: [],
      currentJobIndex: j + 1,
      scheduledJobs: [],
      skippedJobs: [],
      totalProfit: 0,
      scheduledCount: 0,
      skippedCount: 0,
      phase: "sort",
      comparisons: totalComparisons,
      explanation: `Comparing profit of job ${sorted[j + 1].id} (${sorted[j + 1].profit}) with job ${sorted[j].id} (${sorted[j].profit}).`,
      pseudocodeLine: pseudocodeLineByStep[0],
      result: "running",
    });

    while (j >= 0 && sorted[j].profit < key.profit) {
      totalComparisons += 1;
      sorted[j + 1] = sorted[j];
      j -= 1;

      addStep({
        jobs: [...sorted],
        slots: [],
        currentJobIndex: j + 1,
        scheduledJobs: [],
        skippedJobs: [],
        totalProfit: 0,
        scheduledCount: 0,
        skippedCount: 0,
        phase: "sort",
        comparisons: totalComparisons,
        explanation: `Moving job ${sorted[j + 1].id} to make room for higher-profit job ${key.id}.`,
        pseudocodeLine: pseudocodeLineByStep[0],
        result: "running",
      });
    }

    sorted[j + 1] = key;

    addStep({
      jobs: [...sorted],
      slots: [],
      currentJobIndex: j + 1,
      scheduledJobs: [],
      skippedJobs: [],
      totalProfit: 0,
      scheduledCount: 0,
      skippedCount: 0,
      phase: "sort",
      comparisons: totalComparisons,
      explanation: `Placed job ${key.id} at position ${j + 1}.`,
      pseudocodeLine: pseudocodeLineByStep[0],
      result: "running",
    });
  }

  // Determine effective slot count
  const maxDeadline = Math.max(...sorted.map((job) => job.deadline));
  const effectiveSlots = Math.min(maxDeadline, sorted.length);
  const slots: (string | null)[] = Array(effectiveSlots).fill(null);

  // Sorting complete
  addStep({
    jobs: [...sorted],
    slots: [...slots],
    currentJobIndex: null,
    scheduledJobs: [],
    skippedJobs: [],
    totalProfit: 0,
    scheduledCount: 0,
    skippedCount: 0,
    phase: "schedule",
    comparisons: totalComparisons,
    explanation: `Sorting complete. Using ${effectiveSlots} time slot(s). Processing jobs in profit order.`,
    pseudocodeLine: pseudocodeLineByStep[4],
    result: "running",
  });

  // Scheduling phase
  let totalProfit = 0;
  const scheduledJobs: string[] = [];
  const skippedJobs: string[] = [];
  const scheduledCount = 0;
  const skippedCount = 0;

  // Track slot usage separately since we mutate slots
  const slotOccupied: boolean[] = Array(effectiveSlots).fill(false);

  for (let i = 0; i < sorted.length; i += 1) {
    const job = sorted[i];

    // Skip non-positive profit jobs
    if (job.profit <= 0) {
      skippedJobs.push(job.id);
      addStep({
        jobs: [...sorted],
        slots: [...slots],
        currentJobIndex: i,
        scheduledJobs: [...scheduledJobs],
        skippedJobs: [...skippedJobs],
        totalProfit,
        scheduledCount: scheduledJobs.length,
        skippedCount: skippedJobs.length,
        phase: "skip",
        comparisons: totalComparisons,
        explanation: `Skipping job ${job.id}: non-positive profit (${job.profit}).`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "running",
      });
      continue;
    }

    // Skip zero or negative deadline jobs
    if (job.deadline <= 0) {
      skippedJobs.push(job.id);
      addStep({
        jobs: [...sorted],
        slots: [...slots],
        currentJobIndex: i,
        scheduledJobs: [...scheduledJobs],
        skippedJobs: [...skippedJobs],
        totalProfit,
        scheduledCount: scheduledJobs.length,
        skippedCount: skippedJobs.length,
        phase: "skip",
        comparisons: totalComparisons,
        explanation: `Skipping job ${job.id}: invalid deadline (${job.deadline}).`,
        pseudocodeLine: pseudocodeLineByStep[5],
        result: "running",
      });
      continue;
    }

    // Find latest available slot at or before deadline
    const latestSlot = Math.min(job.deadline - 1, effectiveSlots - 1);
    let assignedSlot = -1;

    for (let s = latestSlot; s >= 0; s -= 1) {
      totalComparisons += 1;
      if (!slotOccupied[s]) {
        assignedSlot = s;
        break;
      }
    }

    if (assignedSlot >= 0) {
      // Schedule the job
      slotOccupied[assignedSlot] = true;
      slots[assignedSlot] = job.id;
      scheduledJobs.push(job.id);
      totalProfit += job.profit;

      addStep({
        jobs: [...sorted],
        slots: [...slots],
        currentJobIndex: i,
        scheduledJobs: [...scheduledJobs],
        skippedJobs: [...skippedJobs],
        totalProfit,
        scheduledCount: scheduledJobs.length,
        skippedCount: skippedJobs.length,
        phase: "schedule",
        comparisons: totalComparisons,
        explanation: `Scheduled job ${job.id} (profit=${job.profit}) in slot ${assignedSlot + 1}.`,
        pseudocodeLine: pseudocodeLineByStep[8],
        result: "running",
      });
    } else {
      // No available slot
      skippedJobs.push(job.id);
      addStep({
        jobs: [...sorted],
        slots: [...slots],
        currentJobIndex: i,
        scheduledJobs: [...scheduledJobs],
        skippedJobs: [...skippedJobs],
        totalProfit,
        scheduledCount: scheduledJobs.length,
        skippedCount: skippedJobs.length,
        phase: "skip",
        comparisons: totalComparisons,
        explanation: `Skipping job ${job.id}: no available slot before deadline ${job.deadline}.`,
        pseudocodeLine: pseudocodeLineByStep[11],
        result: "running",
      });
    }
  }

  // Final state
  const slotsUsed = slotOccupied.filter(Boolean).length;
  addStep({
    jobs: [...sorted],
    slots: [...slots],
    currentJobIndex: null,
    scheduledJobs: [...scheduledJobs],
    skippedJobs: [...skippedJobs],
    totalProfit,
    scheduledCount: scheduledJobs.length,
    skippedCount: skippedJobs.length,
    phase: "complete",
    comparisons: totalComparisons,
    explanation: `Scheduling complete. Total profit = ${totalProfit}. ${scheduledJobs.length} job(s) scheduled, ${skippedJobs.length} skipped.`,
    pseudocodeLine: pseudocodeLineByStep[13],
    result: "completed",
  });

  return steps;
}

export default function JobSchedulingPage() {
  const [jobs, setJobs] = useState<Job[]>(defaultJobs);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<JobSchedulingStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [scheduledCount, setScheduledCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [slotsUsed, setSlotsUsed] = useState(0);
  const [comparisons, setComparisons] = useState(0);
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
    setTotalProfit(0);
    setScheduledCount(0);
    setSkippedCount(0);
    setSlotsUsed(0);
    setComparisons(0);
    setResultMessage(null);
  }, []);

  const handleGenerateRandomJobs = useCallback(() => {
    if (isLocked) return;
    const count = 4 + Math.floor(pseudoRandom(Date.now()) * 4); // 4-7 jobs
    const newJobs: Job[] = [];
    for (let i = 0; i < count; i += 1) {
      const id = String.fromCharCode(97 + i);
      const deadline = 1 + Math.floor(pseudoRandom(i * 7 + 1) * 5); // 1-5
      const profit = 10 + Math.floor(pseudoRandom(i * 13 + 2) * 90); // 10-100
      newJobs.push({ id, deadline, profit });
    }
    setJobs(newJobs);
    resetVisualizer();
  }, [isLocked, resetVisualizer]);

  const handleRun = useCallback(async () => {
    if (jobs.length === 0) {
      setResultMessage("No jobs to process. Add jobs first.");
      return;
    }

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(jobs);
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
      setTotalProfit(step.totalProfit);
      setScheduledCount(step.scheduledCount);
      setSkippedCount(step.skippedCount);
      setSlotsUsed(step.slots.filter(Boolean).length);
      setComparisons(step.comparisons);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        setResultMessage(
          `Total profit = ${step.totalProfit}. ${step.scheduledCount} job(s) scheduled, ${step.skippedCount} skipped.`
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
      if (cancelRef.current || runIdRef.current !== runId) return;
    }

    setAlgorithmState("idle");
  }, [jobs, isLocked, speed, resetVisualizer]);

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
    setTotalProfit(step.totalProfit);
    setScheduledCount(step.scheduledCount);
    setSkippedCount(step.skippedCount);
    setSlotsUsed(step.slots.filter(Boolean).length);
    setComparisons(step.comparisons);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      setResultMessage(
        `Total profit = ${step.totalProfit}. ${step.scheduledCount} job(s) scheduled, ${step.skippedCount} skipped.`
      );
    } else {
      setAlgorithmState("idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setTotalProfit(step.totalProfit);
    setScheduledCount(step.scheduledCount);
    setSkippedCount(step.skippedCount);
    setSlotsUsed(step.slots.filter(Boolean).length);
    setComparisons(step.comparisons);
    setAlgorithmState("idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleJobInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw === "") {
      setJobs([]);
      return;
    }
    const parts = raw.split(",").map((s) => s.trim()).filter((s) => s !== "");
    try {
      const newJobs: Job[] = parts.map((part, i) => {
        const [id, deadlineStr, profitStr] = part.split(":").map((s) => s.trim());
        const deadline = Number(deadlineStr);
        const profit = Number(profitStr);
        if (!id || Number.isNaN(deadline) || Number.isNaN(profit)) {
          throw new Error(`Invalid job: ${part}`);
        }
        return { id, deadline, profit };
      });
      setJobs(newJobs);
    } catch {
      // Invalid input, keep current jobs
    }
  };

  const activeSlots = currentStep?.slots ?? [];
  const formattedJobs = useMemo(
    () =>
      jobs.map((job) => ({
        ...job,
        ratio: job.profit,
      })),
    [jobs]
  );

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Job Scheduling Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Maximize profit by scheduling jobs before their deadlines. One job per time slot.
            Jobs are processed in descending profit order and placed in the latest available slot.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              type="text"
              value={jobs.map((j) => `${j.id}:${j.deadline}:${j.profit}`).join(",")}
              onChange={handleJobInputChange}
              placeholder="e.g. a:2:100, b:1:19, c:2:27"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
              title="Comma-separated id:deadline:profit triples"
            />
            <button
              onClick={handleGenerateRandomJobs}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Shuffle className="mr-1 inline h-4 w-4" /> Random Jobs
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Jobs</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Count: {jobs.length}
              </div>
            </div>

            <div className="mt-4">
              <ItemBarCanvas
                items={currentStep?.jobs ?? jobs}
                getLabel={(job) => `${job.id} (d=${job.deadline}, p=${job.profit})`}
                getValue={(job) => job.profit}
                getMaxValue={() => {
                  const profits = (currentStep?.jobs ?? jobs).map((j) => j.profit);
                  return profits.length > 0 ? Math.max(...profits) : 1;
                }}
                cellStates={activeSlots.reduce<Record<number, CellState>>((acc, jobId, i) => {
                      acc[i] = jobId ? "active" : "default";
                      return acc;
                    }, {})}
                className="max-h-64 overflow-y-auto"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Timeline Slots</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Slots: {activeSlots.length}
              </div>
            </div>

            <div className="mt-4">
              <ItemBarCanvas
                items={activeSlots.map((jobId, index) => ({
                  id: `slot-${index}`,
                  jobId,
                  profit: jobId ? 1 : 0,
                  label: `Slot ${index + 1}: ${jobId ?? "Empty"}`,
                }))}
                emptyState={<p className="text-sm text-[#556B2F]">Press Start to schedule jobs into slots.</p>}
                getLabel={(slot) => slot.label}
                getValue={(slot) => slot.profit}
                getMaxValue={() => 1}
                cellStates={activeSlots.reduce<Record<number, CellState>>((acc, jobId, i) => {
                  acc[i] = jobId ? "active" : "default";
                  return acc;
                }, {})}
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
                  Total Profit
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{totalProfit}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Jobs Scheduled
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{scheduledCount}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Jobs Skipped
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{skippedCount}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Slots Used
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{slotsUsed}</p>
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n²)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Slot search per job</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Space</p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n)</p>
                <p className="mt-1 text-xs text-[#7A8650]">Job + slot storage</p>
              </div>
            </div>
          </div>
        </section>

        {currentStep && (
          <StepExplanationCard
            operation={
              currentStep.result === "completed"
                ? "Job Scheduling Complete"
                : "Assign Highest-Profit Job to Latest Free Slot"
            }
            why="Placing high-profit jobs in the latest free slot <= deadline leaves earlier slots open for tighter deadlines."
            details={[
              currentStep.explanation,
              `Total profit = ${currentStep.totalProfit}, scheduled = ${currentStep.scheduledCount}, skipped = ${currentStep.skippedCount}.`,
            ]}
            nextStep={
              currentStep.result === "completed"
                ? "All jobs have been evaluated."
                : "Evaluate the next highest-profit job."
            }
            timeComplexity="O(n²)"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        <div className="mt-6 rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] p-4">
          <h3 className="text-lg font-semibold text-[#4B5320]">Scheduled Jobs</h3>
          <div className="mt-3 space-y-2">
            {currentStep?.scheduledJobs.map((jobId) => {
              const job = jobs.find((j) => j.id === jobId);
              if (!job) return null;
              return (
                <div key={jobId} className="flex justify-between items-center p-2 rounded border border-[#D8CCA3] bg-[#F1E8C7]">
                  <span className="text-sm font-medium text-[#4B5320]">{job.id}</span>
                  <span className="text-sm font-mono text-[#556B2F]">
                    deadline={job.deadline}, profit={job.profit}
                  </span>
                </div>
              );
            })}
            {currentStep?.skippedJobs.map((jobId) => {
              const job = jobs.find((j) => j.id === jobId);
              if (!job) return null;
              return (
                <div key={`skipped-${jobId}`} className="flex justify-between items-center p-2 rounded border border-[#D8CCA3] bg-[#E9DFBA] text-[#7A8650]">
                  <span className="text-sm font-medium">{job.id} (skipped)</span>
                  <span className="text-sm font-mono">
                    deadline={job.deadline}, profit={job.profit}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <BeginnerGuidePanel guide={GREEDY_DP_BEGINNER_GUIDES["job-scheduling"]} />
      </div>
    </main>
  );
}
