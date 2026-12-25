"use client";

import Link from "next/link";
import { Shuffle } from "lucide-react";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { StepExplanationCard } from "@/components/learning/step-explanation-card";
import { GREEDY_DP_BEGINNER_GUIDES } from "@/lib/learning/greedy-dp";
import { useCallback, useRef, useState } from "react";

import { AlgorithmControls } from "@/components/algorithm-controls";
import { ItemBarCanvas } from "@/components/item-bar-canvas";
import type { CellState } from "@/components/array-visualizer/types";
import { cn } from "@/lib/utils";
import { pseudoRandom } from "@/lib/utils";

const defaultText = "ABRACADABRA";

type AlgorithmState = "idle" | "running" | "paused" | "completed";

type HuffmanNode = {
  id: string;
  char: string | null;
  frequency: number;
  isLeaf: boolean;
  sequenceNumber: number;
  left: string | null;
  right: string | null;
};

type HuffmanEdge = {
  parentId: string;
  childId: string;
  bit: "0" | "1";
};

type HuffmanStep = {
  frequencyMap: Record<string, number>;
  queue: HuffmanNode[];
  nodes: HuffmanNode[];
  edges: HuffmanEdge[];
  currentExtracted: { left: HuffmanNode; right: HuffmanNode } | null;
  currentParent: HuffmanNode | null;
  codes: Record<string, string>;
  encodedText: string;
  phase: "count-freq" | "build-queue" | "merge-nodes" | "build-tree" | "generate-codes" | "encode" | "complete";
  comparisons: number;
  merges: number;
  uniqueChars: number;
  totalFrequency: number;
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "Input: text (or manual frequencies)",
  "for each char in text:",
  "    frequency[char]++",
  "for each (char, freq) in frequency:",
  "    create leaf node {char, freq}",
  "    insert into min-priority queue",
  "while queue size > 1:",
  "    left = extractMin(queue)",
  "    right = extractMin(queue)",
  "    parent = {freq: left.freq + right.freq, left, right}",
  "    insert parent into queue",
  "root = queue.extractMin()",
  "generateCodes(root, \"\")",
  "    if node is leaf: codes[node.char] = currentCode",
  "    else: generateCodes(node.left, code + \"0\"), generateCodes(node.right, code + \"1\")",
  "encoded = \"\"",
  "for each char in text:",
  "    encoded += codes[char]",
  "return {codes, encoded, compressionStats}",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "for each char in text:",
  1: "    frequency[char]++",
  2: "for each (char, freq) in frequency:",
  3: "    create leaf node {char, freq}",
  4: "    insert into min-priority queue",
  5: "while queue size > 1:",
  6: "    left = extractMin(queue)",
  7: "    right = extractMin(queue)",
  8: "    parent = {freq: left.freq + right.freq, left, right}",
  9: "    insert parent into queue",
  10: "root = queue.extractMin()",
  11: "generateCodes(root, \"\")",
  12: "    if node is leaf: codes[node.char] = currentCode",
  13: "    else: generateCodes(node.left, code + \"0\")",
  14: "    generateCodes(node.right, code + \"1\")",
  15: "encoded = \"\"",
  16: "for each char in text:",
  17: "    encoded += codes[char]",
  18: "return {codes, encoded, compressionStats}",
};

function better(a: HuffmanNode, b: HuffmanNode): number {
  if (a.frequency !== b.frequency) return a.frequency - b.frequency;
  return a.sequenceNumber - b.sequenceNumber;
}

type NodePosition = { x: number; y: number };

function computeHuffmanTreeLayout(
  nodes: HuffmanNode[],
  edges: HuffmanEdge[]
): { positions: Map<string, NodePosition>; width: number; height: number } {
  const positions = new Map<string, NodePosition>();
  if (nodes.length === 0) {
    return { positions, width: 600, height: 320 };
  }

  const X_STEP = 68;
  const Y_STEP = 82;
  const PAD_X = 48;
  const PAD_Y = 44;

  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const childIds = new Set(edges.map((edge) => edge.childId));
  const childrenByParent = new Map<string, string[]>();
  for (const edge of edges) {
    if (!nodeById.has(edge.parentId) || !nodeById.has(edge.childId)) continue;
    const list = childrenByParent.get(edge.parentId) ?? [];
    list.push(edge.childId);
    childrenByParent.set(edge.parentId, list);
  }

  const roots = nodes.filter((node) => !childIds.has(node.id));
  let nextSlot = 0;
  let maxDepth = 0;

  const assign = (nodeId: string, depth: number, visited: Set<string>): number => {
    if (visited.has(nodeId)) {
      return PAD_X + nextSlot * X_STEP;
    }
    visited.add(nodeId);
    maxDepth = Math.max(maxDepth, depth);

    const children = childrenByParent.get(nodeId) ?? [];
    if (children.length === 0) {
      const x = PAD_X + nextSlot * X_STEP;
      const y = PAD_Y + depth * Y_STEP;
      nextSlot += 1;
      positions.set(nodeId, { x, y });
      return x;
    }

    const childXs = children.map((childId) => assign(childId, depth + 1, visited));
    const avgX = childXs.reduce((sum, x) => sum + x, 0) / childXs.length;
    positions.set(nodeId, { x: avgX, y: PAD_Y + depth * Y_STEP });
    return avgX;
  };

  const visited = new Set<string>();
  roots.forEach((root, idx) => {
    if (idx > 0) {
      nextSlot += 0.4;
    }
    assign(root.id, 0, visited);
  });

  const contentWidth = Math.max(1, nextSlot - 1) * X_STEP + PAD_X * 2;
  const width = Math.max(600, Math.ceil(contentWidth));
  const height = Math.max(320, (maxDepth + 1) * Y_STEP + PAD_Y);

  if (contentWidth < width) {
    const offsetX = (width - contentWidth) / 2;
    for (const [id, pos] of positions.entries()) {
      positions.set(id, { x: pos.x + offsetX, y: pos.y });
    }
  }

  return { positions, width, height };
}

function generateSteps(text: string, manualFreqs: Record<string, number>): HuffmanStep[] {
  const steps: HuffmanStep[] = [];
  let stepIndex = 0;
  let totalComparisons = 0;
  let totalMerges = 0;
  let sequenceCounter = 0;

  const addStep = ({
    frequencyMap,
    queue,
    nodes,
    edges,
    currentExtracted,
    currentParent,
    codes,
    encodedText,
    phase,
    comparisons,
    merges,
    uniqueChars,
    totalFrequency,
    explanation,
    pseudocodeLine,
    result,
  }: {
    frequencyMap: Record<string, number>;
    queue: HuffmanNode[];
    nodes: HuffmanNode[];
    edges: HuffmanEdge[];
    currentExtracted: { left: HuffmanNode; right: HuffmanNode } | null;
    currentParent: HuffmanNode | null;
    codes: Record<string, string>;
    encodedText: string;
    phase: HuffmanStep["phase"];
    comparisons: number;
    merges: number;
    uniqueChars: number;
    totalFrequency: number;
    explanation: string;
    pseudocodeLine: string | null;
    result: "running" | "completed" | null;
  }) => {
    steps.push({
      frequencyMap: { ...frequencyMap },
      queue: [...queue],
      nodes: [...nodes],
      edges: [...edges],
      currentExtracted: currentExtracted ? { left: { ...currentExtracted.left }, right: { ...currentExtracted.right } } : null,
      currentParent: currentParent ? { ...currentParent } : null,
      codes: { ...codes },
      encodedText,
      phase,
      comparisons,
      merges,
      uniqueChars,
      totalFrequency,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Handle empty input
  if (text.length === 0 && Object.keys(manualFreqs).length === 0) {
    addStep({
      frequencyMap: {},
      queue: [],
      nodes: [],
      edges: [],
      currentExtracted: null,
      currentParent: null,
      codes: {},
      encodedText: "",
      phase: "complete",
      comparisons: 0,
      merges: 0,
      uniqueChars: 0,
      totalFrequency: 0,
      explanation: "No input provided. Nothing to encode.",
      pseudocodeLine: "return {codes, encoded, compressionStats}",
      result: "completed",
    });
    return steps;
  }

  // Validate manual frequencies
  for (const [char, freq] of Object.entries(manualFreqs)) {
    if (!Number.isFinite(freq) || freq <= 0) {
      addStep({
        frequencyMap: manualFreqs,
        queue: [],
        nodes: [],
        edges: [],
        currentExtracted: null,
        currentParent: null,
        codes: {},
        encodedText: "",
        phase: "complete",
        comparisons: 0,
        merges: 0,
        uniqueChars: Object.keys(manualFreqs).length,
        totalFrequency: 0,
        explanation: `Invalid frequency for character "${char}": ${freq}. Frequencies must be positive finite numbers.`,
        pseudocodeLine: "return {codes, encoded, compressionStats}",
        result: "completed",
      });
      return steps;
    }
  }

  // Detect duplicate characters in manual mode (already handled by Record keys, but note it)

  // Step 1: Count frequencies
  let frequencyMap: Record<string, number> = {};
  const chars = text.length > 0 ? Array.from(text) : Object.keys(manualFreqs);

  if (text.length > 0) {
    frequencyMap = {};
    for (const char of chars) {
      totalComparisons += 1;
      frequencyMap[char] = (frequencyMap[char] ?? 0) + 1;
    }
  } else {
    frequencyMap = { ...manualFreqs };
  }

  const uniqueChars = Object.keys(frequencyMap).length;
  const totalFrequency = Object.values(frequencyMap).reduce((sum, f) => sum + f, 0);

  // Initial state after counting
  addStep({
    frequencyMap: { ...frequencyMap },
    queue: [],
    nodes: [],
    edges: [],
    currentExtracted: null,
    currentParent: null,
    codes: {},
    encodedText: "",
    phase: "count-freq",
    comparisons: totalComparisons,
    merges: 0,
    uniqueChars,
    totalFrequency,
    explanation: `Counted frequencies for ${uniqueChars} unique character(s). Total frequency: ${totalFrequency}.`,
    pseudocodeLine: pseudocodeLineByStep[1],
    result: "running",
  });

  // Handle single unique character
  if (uniqueChars === 1) {
    const [char, freq] = Object.entries(frequencyMap)[0];
    const leafNode: HuffmanNode = {
      id: `n0`,
      char,
      frequency: freq,
      isLeaf: true,
      sequenceNumber: sequenceCounter++,
      left: null,
      right: null,
    };
    const codes: Record<string, string> = { [char]: "0" };
    const encodedText = text.length > 0 ? "0".repeat(text.length) : "";

    addStep({
      frequencyMap: { ...frequencyMap },
      queue: [leafNode],
      nodes: [leafNode],
      edges: [],
      currentExtracted: null,
      currentParent: null,
      codes,
      encodedText,
      phase: "generate-codes",
      comparisons: totalComparisons,
      merges: 0,
      uniqueChars,
      totalFrequency,
      explanation: `Single unique character "${char}" assigned code "0".`,
      pseudocodeLine: pseudocodeLineByStep[12],
      result: "completed",
    });
    return steps;
  }

  // Step 2: Build queue - create leaf nodes and insert into min-heap
  const leafNodes: HuffmanNode[] = [];
  let nodeIdCounter = 0;

  for (const [char, freq] of Object.entries(frequencyMap)) {
    const node: HuffmanNode = {
      id: `n${nodeIdCounter++}`,
      char,
      frequency: freq,
      isLeaf: true,
      sequenceNumber: sequenceCounter++,
      left: null,
      right: null,
    };
    leafNodes.push(node);
    totalComparisons += 1;

    addStep({
      frequencyMap: { ...frequencyMap },
      queue: [...leafNodes],
      nodes: [...leafNodes],
      edges: [],
      currentExtracted: null,
      currentParent: null,
      codes: {},
      encodedText: "",
      phase: "build-queue",
      comparisons: totalComparisons,
      merges: 0,
      uniqueChars,
      totalFrequency,
      explanation: `Created leaf node for "${char}" (frequency ${freq}) and inserted into queue.`,
      pseudocodeLine: pseudocodeLineByStep[4],
      result: "running",
    });
  }

  // Step 3: Merge nodes using binary min-heap
  const heap = [...leafNodes];

  function heapifyUp(heap: HuffmanNode[], index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (better(heap[index], heap[parentIndex]) < 0) {
        [heap[index], heap[parentIndex]] = [heap[parentIndex], heap[index]];
        totalComparisons += 1;
        addStep({
          frequencyMap: { ...frequencyMap },
          queue: [...heap],
          nodes: [...heap],
          edges: [],
          currentExtracted: null,
          currentParent: null,
          codes: {},
          encodedText: "",
          phase: "build-queue",
          comparisons: totalComparisons,
          merges: 0,
          uniqueChars,
          totalFrequency,
          explanation: "Adjusting heap after insertion.",
          pseudocodeLine: pseudocodeLineByStep[4],
          result: "running",
        });
        index = parentIndex;
      } else {
        break;
      }
    }
  }

  function heapifyDown(heap: HuffmanNode[], index: number): void {
    const n = heap.length;
    while (true) {
      let smallest = index;
      const left = 2 * index + 1;
      const right = 2 * index + 2;

      totalComparisons += 1;
      if (left < n && better(heap[left], heap[smallest]) < 0) {
        smallest = left;
      }
      totalComparisons += 1;
      if (right < n && better(heap[right], heap[smallest]) < 0) {
        smallest = right;
      }

      if (smallest !== index) {
        [heap[index], heap[smallest]] = [heap[smallest], heap[index]];
        index = smallest;
        addStep({
          frequencyMap: { ...frequencyMap },
          queue: [...heap],
          nodes: [...heap],
          edges: [],
          currentExtracted: null,
          currentParent: null,
          codes: {},
          encodedText: "",
          phase: "build-queue",
          comparisons: totalComparisons,
          merges: 0,
          uniqueChars,
          totalFrequency,
          explanation: "Adjusting heap after extraction.",
          pseudocodeLine: pseudocodeLineByStep[6],
          result: "running",
        });
      } else {
        break;
      }
    }
  }

  function extractMin(heap: HuffmanNode[]): HuffmanNode {
    const min = heap[0];
    heap[0] = heap[heap.length - 1];
    heap.pop();
    if (heap.length > 0) {
      heapifyDown(heap, 0);
    }
    return min;
  }

  function insertNode(heap: HuffmanNode[], node: HuffmanNode): void {
    heap.push(node);
    heapifyUp(heap, heap.length - 1);
  }

  // Build heap from leaf nodes
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i -= 1) {
    heapifyDown(heap, i);
  }

  addStep({
    frequencyMap: { ...frequencyMap },
    queue: [...heap],
    nodes: [...heap],
    edges: [],
    currentExtracted: null,
    currentParent: null,
    codes: {},
    encodedText: "",
    phase: "build-queue",
    comparisons: totalComparisons,
    merges: 0,
    uniqueChars,
    totalFrequency,
    explanation: "Min-priority queue built with all leaf nodes.",
    pseudocodeLine: pseudocodeLineByStep[4],
    result: "running",
  });

  // Merge loop
  const allNodes: HuffmanNode[] = [...heap];
  const allEdges: HuffmanEdge[] = [];

  while (heap.length > 1) {
    const left = extractMin(heap);
    totalComparisons += 1;
    const right = extractMin(heap);
    totalComparisons += 1;

    addStep({
      frequencyMap: { ...frequencyMap },
      queue: [...heap],
      nodes: [...allNodes],
      edges: [...allEdges],
      currentExtracted: { left: { ...left }, right: { ...right } },
      currentParent: null,
      codes: {},
      encodedText: "",
      phase: "merge-nodes",
      comparisons: totalComparisons,
      merges: totalMerges,
      uniqueChars,
      totalFrequency,
      explanation: `Extracted two minimum nodes: "${left.char ?? "internal"}" (freq ${left.frequency}) and "${right.char ?? "internal"}" (freq ${right.frequency}).`,
      pseudocodeLine: pseudocodeLineByStep[6],
      result: "running",
    });

    const parentFrequency = left.frequency + right.frequency;
    const parent: HuffmanNode = {
      id: `n${nodeIdCounter++}`,
      char: null,
      frequency: parentFrequency,
      isLeaf: false,
      sequenceNumber: sequenceCounter++,
      left: left.id,
      right: right.id,
    };

    totalMerges += 1;
    allNodes.push(parent);
    allEdges.push({ parentId: parent.id, childId: left.id, bit: "0" });
    allEdges.push({ parentId: parent.id, childId: right.id, bit: "1" });

    addStep({
      frequencyMap: { ...frequencyMap },
      queue: [...heap],
      nodes: [...allNodes],
      edges: [...allEdges],
      currentExtracted: null,
      currentParent: parent,
      codes: {},
      encodedText: "",
      phase: "build-tree",
      comparisons: totalComparisons,
      merges: totalMerges,
      uniqueChars,
      totalFrequency,
      explanation: `Created parent node with frequency ${parentFrequency} (${left.frequency} + ${right.frequency}). Left child = bit "0", right child = bit "1".`,
      pseudocodeLine: pseudocodeLineByStep[8],
      result: "running",
    });

    insertNode(heap, parent);

    addStep({
      frequencyMap: { ...frequencyMap },
      queue: [...heap],
      nodes: [...allNodes],
      edges: [...allEdges],
      currentExtracted: null,
      currentParent: null,
      codes: {},
      encodedText: "",
      phase: "merge-nodes",
      comparisons: totalComparisons,
      merges: totalMerges,
      uniqueChars,
      totalFrequency,
      explanation: `Inserted parent node (frequency ${parentFrequency}) back into queue.`,
      pseudocodeLine: pseudocodeLineByStep[9],
      result: "running",
    });
  }

  const root = heap[0];

  addStep({
    frequencyMap: { ...frequencyMap },
    queue: [],
    nodes: [...allNodes],
    edges: [...allEdges],
    currentExtracted: null,
    currentParent: null,
    codes: {},
    encodedText: "",
    phase: "build-tree",
    comparisons: totalComparisons,
    merges: totalMerges,
    uniqueChars,
    totalFrequency,
    explanation: `Huffman tree complete. Root node has frequency ${root.frequency}.`,
    pseudocodeLine: pseudocodeLineByStep[10],
    result: "running",
  });

  // Step 4: Generate codes
  const codes: Record<string, string> = {};

  function generateCodes(nodeId: string, currentCode: string): void {
    const node = allNodes.find((n) => n.id === nodeId)!;
    if (node.isLeaf && node.char !== null) {
      codes[node.char] = currentCode || "0";
      return;
    }
    if (node.left !== null) {
      generateCodes(node.left, currentCode + "0");
    }
    if (node.right !== null) {
      generateCodes(node.right, currentCode + "1");
    }
  }

  generateCodes(root.id, "");

  addStep({
    frequencyMap: { ...frequencyMap },
    queue: [],
    nodes: [...allNodes],
    edges: [...allEdges],
    currentExtracted: null,
    currentParent: null,
    codes: { ...codes },
    encodedText: "",
    phase: "generate-codes",
    comparisons: totalComparisons,
    merges: totalMerges,
    uniqueChars,
    totalFrequency,
    explanation: `Generated Huffman codes for ${uniqueChars} unique character(s).`,
    pseudocodeLine: pseudocodeLineByStep[12],
    result: "running",
  });

  // Step 5: Encode text
  let encodedText = "";
  if (text.length > 0) {
    for (const char of Array.from(text)) {
      encodedText += codes[char] ?? "";
    }
  }

  addStep({
    frequencyMap: { ...frequencyMap },
    queue: [],
    nodes: [...allNodes],
    edges: [...allEdges],
    currentExtracted: null,
    currentParent: null,
    codes: { ...codes },
    encodedText,
    phase: "encode",
    comparisons: totalComparisons,
    merges: totalMerges,
    uniqueChars,
    totalFrequency,
    explanation: `Encoded text into ${encodedText.length} bits.`,
    pseudocodeLine: pseudocodeLineByStep[16],
    result: "completed",
  });

  return steps;
}

export default function HuffmanCodingPage() {
  const [text, setText] = useState<string>(defaultText);
  const [manualFreqs, setManualFreqs] = useState<Record<string, number>>({});
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<HuffmanStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const [merges, setMerges] = useState(0);
  const [uniqueChars, setUniqueChars] = useState(0);
  const [totalFrequency, setTotalFrequency] = useState(0);
  const [encodedText, setEncodedText] = useState<string>("");
  const [codes, setCodes] = useState<Record<string, string>>({});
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
    setMerges(0);
    setUniqueChars(0);
    setTotalFrequency(0);
    setEncodedText("");
    setCodes({});
    setResultMessage(null);
  }, []);

  const handleGenerateRandomText = useCallback(() => {
    if (isLocked) return;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const count = 5 + Math.floor(pseudoRandom(Date.now()) * 6);
    let newText = "";
    for (let i = 0; i < count; i += 1) {
      newText += chars[Math.floor(pseudoRandom(i * 3 + 1) * chars.length)];
    }
    setText(newText);
    setManualFreqs({});
    resetVisualizer();
  }, [isLocked, resetVisualizer]);

  const handleRun = useCallback(async () => {
    if (text.length === 0 && Object.keys(manualFreqs).length === 0) {
      setResultMessage("No input provided. Enter text or manual frequencies.");
      return;
    }

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setResultMessage(null);

    const generatedSteps = generateSteps(text, manualFreqs);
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
      setMerges(step.merges);
      setUniqueChars(step.uniqueChars);
      setTotalFrequency(step.totalFrequency);
      setCodes(step.codes);
      setEncodedText(step.encodedText);

      if (step.result === "completed") {
        setAlgorithmState("completed");
        const originalBits = new TextEncoder().encode(text).length * 8;
        const encodedBits = step.encodedText.length;
        const ratio = originalBits > 0 ? ((encodedBits / originalBits) * 100).toFixed(1) : "0.0";
        const saved = originalBits > 0 ? ((1 - encodedBits / originalBits) * 100).toFixed(1) : "0.0";
        setResultMessage(
          `Encoding complete. Original: ${originalBits} bits, Encoded: ${encodedBits} bits, Ratio: ${ratio}%, Saved: ${saved}%.`
        );
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
    }

    setAlgorithmState("idle");
  }, [text, manualFreqs, isLocked, speed, resetVisualizer]);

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
    setMerges(step.merges);
    setUniqueChars(step.uniqueChars);
    setTotalFrequency(step.totalFrequency);
    setCodes(step.codes);
    setEncodedText(step.encodedText);
    if (step.result === "completed") {
      setAlgorithmState("completed");
      const originalBits = new TextEncoder().encode(text).length * 8;
      const encodedBits = step.encodedText.length;
      const ratio = originalBits > 0 ? ((encodedBits / originalBits) * 100).toFixed(1) : "0.0";
      const saved = originalBits > 0 ? ((1 - encodedBits / originalBits) * 100).toFixed(1) : "0.0";
      setResultMessage(
        `Encoding complete. Original: ${originalBits} bits, Encoded: ${encodedBits} bits, Ratio: ${ratio}%, Saved: ${saved}%.`
      );
    } else {
      setAlgorithmState(algorithmState === "paused" ? "paused" : "idle");
      setResultMessage(null);
    }
  }, [steps, currentStepIndex, algorithmState, text]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    const step = steps[nextIndex];
    setComparisons(step.comparisons);
    setMerges(step.merges);
    setUniqueChars(step.uniqueChars);
    setTotalFrequency(step.totalFrequency);
    setCodes(step.codes);
    setEncodedText(step.encodedText);
    setAlgorithmState(algorithmState === "paused" ? "paused" : "idle");
    setResultMessage(null);
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value);
    setManualFreqs({});
  };

  const handleManualFreqChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw === "") {
      setManualFreqs({});
      return;
    }
    const parts = raw.split(",").map((s) => s.trim()).filter((s) => s !== "");
    try {
      const newFreqs: Record<string, number> = {};
      for (const part of parts) {
        const [char, freqStr] = part.split(":").map((s) => s.trim());
        if (!char || char.length !== 1) {
          throw new Error(`Invalid character: "${char}"`);
        }
        const freq = Number(freqStr);
        if (Number.isNaN(freq) || !Number.isFinite(freq) || freq <= 0) {
          throw new Error(`Invalid frequency for "${char}": ${freqStr}`);
        }
        newFreqs[char] = freq;
      }
      setManualFreqs(newFreqs);
      setText("");
    } catch {
      // Invalid input, keep current values
    }
  };

  const computeStats = () => {
    const originalBits = new TextEncoder().encode(text).length * 8;
    const encodedBits = encodedText.length;
    const ratio = originalBits > 0 ? ((encodedBits / originalBits) * 100).toFixed(1) : "0.0";
    const saved = originalBits > 0 ? ((1 - encodedBits / originalBits) * 100).toFixed(1) : "0.0";
    return { originalBits, encodedBits, ratio, saved };
  };

  const stats = computeStats();

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to homepage
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
            Huffman Coding Visualizer
          </h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Build an optimal prefix-free binary code using a greedy min-priority queue. More frequent
            characters get shorter codes.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={text}
              onChange={handleTextChange}
              placeholder="e.g. ABRACADABRA"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
              title="Input text to encode"
            />
            <input
              type="text"
              value={Object.entries(manualFreqs).map(([c, f]) => `${c}:${f}`).join(",")}
              onChange={handleManualFreqChange}
              placeholder="e.g. A:5, B:9, C:12"
              className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2.5 text-sm text-[#4B5320] outline-none ring-[#AAB76A] transition focus:ring"
              title="Comma-separated char:frequency pairs"
            />
            <button
              onClick={handleGenerateRandomText}
              disabled={isLocked}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                isLocked
                  ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                  : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
              )}
            >
              <Shuffle className="mr-1 inline h-4 w-4" /> Random Text
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Frequency Table</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Unique: {uniqueChars}
              </div>
            </div>

            <div className="mt-4">
              <ItemBarCanvas
                items={Object.entries(currentStep?.frequencyMap ?? {}).map(([char, freq]) => ({
                  id: char,
                  char,
                  frequency: freq,
                }))}
                getLabel={(item) => `${item.char} (${item.frequency})`}
                getValue={(item) => item.frequency}
                getMaxValue={() => {
                  const freqs = Object.values(currentStep?.frequencyMap ?? {});
                  return freqs.length > 0 ? Math.max(...freqs) : 1;
                }}
                cellStates={currentStep?.queue
                  ? currentStep.queue.reduce<Record<number, CellState>>((acc, node, i) => {
                      acc[i] = node.isLeaf ? "active" : "default";
                      return acc;
                    }, {})
                  : {}}
                className="max-h-64 overflow-y-auto"
                emptyState={<p className="text-sm text-[#556B2F]">Press Start to compute character frequencies.</p>}
              />
            </div>

            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold text-[#4B5320]">Huffman Codes</h3>
              <div className="space-y-1">
                {Object.entries(currentStep?.codes ?? {}).map(([char, code]) => (
                  <div key={char} className="flex justify-between items-center p-2 rounded border border-[#D8CCA3] bg-[#F1E8C7]">
                    <span className="text-sm font-medium text-[#4B5320]">
                      {char === " " ? "space" : char === "\n" ? "newline" : char}
                    </span>
                    <span className="text-sm font-mono text-[#556B2F]">{code}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Min Priority Queue</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Size: {currentStep?.queue?.length ?? 0}
              </div>
            </div>

            <div className="mt-4">
              <ItemBarCanvas
                items={currentStep?.queue?.map((node, index) => ({
                  id: node.id,
                  char: node.char ?? "internal",
                  frequency: node.frequency,
                  isLeaf: node.isLeaf,
                })) ?? []}
                getLabel={(item) => `${item.char} (f=${item.frequency})`}
                getValue={(item) => item.frequency}
                getMaxValue={() => {
                  const freqs = (currentStep?.queue ?? []).map((n) => n.frequency);
                  return freqs.length > 0 ? Math.max(...freqs) : 1;
                }}
                emptyState={<p className="text-sm text-[#556B2F]">Press Start to build the priority queue.</p>}
                cellStates={currentStep?.queue
                  ? currentStep.queue.reduce<Record<number, CellState>>((acc, node, i) => {
                      if (currentStep.currentExtracted &&
                          (node.id === currentStep.currentExtracted.left.id ||
                           node.id === currentStep.currentExtracted.right.id)) {
                        acc[i] = "comparing";
                      } else if (currentStep.currentParent && node.id === currentStep.currentParent.id) {
                        acc[i] = "active";
                      } else {
                        acc[i] = "default";
                      }
                      return acc;
                    }, {})
                  : {}}
                className="max-h-64 overflow-y-auto"
              />
            </div>

            {currentStep?.currentExtracted && (
              <div className="mt-3 p-2 rounded border border-[#7D8F3B] bg-[#F1E8C7]/50 text-sm text-[#4B5320]">
                Extracting: &quot;{currentStep.currentExtracted.left.char ?? 'internal'}&quot; (f={currentStep.currentExtracted.left.frequency}) and &quot;{currentStep.currentExtracted.right.char ?? 'internal'}&quot; (f={currentStep.currentExtracted.right.frequency})
              </div>
            )}
            {currentStep?.currentParent && (
              <div className="mt-2 p-2 rounded border border-[#AAB76A] bg-[#F1E8C7]/50 text-sm text-[#4B5320]">
                Created parent: f={currentStep.currentParent.frequency} (left=0, right=1)
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#4B5320]">Huffman Tree</h2>
              <div className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 text-xs font-medium text-[#556B2F]">
                Merges: {merges}
              </div>
            </div>

            <div className="mt-4 max-h-96 overflow-auto rounded-xl border border-[#D8CCA3]/60 bg-[#F1E8C7]/50 p-2">
              {(() => {
                const { positions, width, height } = computeHuffmanTreeLayout(
                  currentStep?.nodes ?? [],
                  currentStep?.edges ?? []
                );
                const nodeRadius = 20;
                return (
                  <svg
                    className="mx-auto block"
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    preserveAspectRatio="xMidYMid meet"
                  >
                    <defs>
                      <marker
                        id="arrowhead"
                        markerWidth={8}
                        markerHeight={6}
                        refX={7}
                        refY={3}
                        orient="auto"
                      >
                        <polygon points="0 0, 8 3, 0 6" fill="#4B5320" />
                      </marker>
                    </defs>
                    {currentStep?.edges?.map((edge) => {
                      const parentPos = positions.get(edge.parentId);
                      const childPos = positions.get(edge.childId);
                      if (!parentPos || !childPos) return null;

                      const dx = childPos.x - parentPos.x;
                      const dy = childPos.y - parentPos.y;
                      const dist = Math.hypot(dx, dy) || 1;
                      const x1 = parentPos.x + (dx / dist) * nodeRadius;
                      const y1 = parentPos.y + (dy / dist) * nodeRadius;
                      const x2 = childPos.x - (dx / dist) * (nodeRadius + 4);
                      const y2 = childPos.y - (dy / dist) * (nodeRadius + 4);
                      const midX = (x1 + x2) / 2 + (edge.bit === "0" ? -10 : 10);
                      const midY = (y1 + y2) / 2;

                      return (
                        <g key={`${edge.parentId}-${edge.childId}`}>
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke="#556B2F"
                            strokeWidth={2}
                            markerEnd="url(#arrowhead)"
                          />
                          <text
                            x={midX}
                            y={midY}
                            textAnchor="middle"
                            fontSize={10}
                            fontWeight="bold"
                            fill="#4B5320"
                          >
                            {edge.bit}
                          </text>
                        </g>
                      );
                    })}
                    {currentStep?.nodes?.map((node) => {
                      const pos = positions.get(node.id);
                      if (!pos) return null;
                      return (
                        <g key={node.id}>
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r={nodeRadius}
                            fill={
                              currentStep?.currentParent?.id === node.id
                                ? "#7D8F3B"
                                : currentStep?.currentExtracted &&
                                  (node.id === currentStep.currentExtracted.left.id ||
                                    node.id === currentStep.currentExtracted.right.id)
                                ? "#AAB76A"
                                : "#F7F1DD"
                            }
                            stroke="#4B5320"
                            strokeWidth={2}
                          />
                          <text
                            x={pos.x}
                            y={pos.y + 4}
                            textAnchor="middle"
                            fontSize={12}
                            fontWeight="bold"
                            fill="#4B5320"
                          >
                            {node.char ?? "•"}
                          </text>
                          <text
                            x={pos.x}
                            y={pos.y + nodeRadius + 13}
                            textAnchor="middle"
                            fontSize={10}
                            fill="#556B2F"
                          >
                            {node.frequency}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}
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
                  Merges
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{merges}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Unique Chars
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{uniqueChars}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Original Bits
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{stats.originalBits}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Encoded Bits
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{stats.encodedBits}</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Compression Ratio
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{stats.ratio}%</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                  Space Saved
                </p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">{stats.saved}%</p>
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
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(n + Σ log Σ)</p>
                <p className="mt-1 text-xs text-[#7A8650]">n = text length, Σ = unique chars</p>
              </div>
              <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Space</p>
                <p className="mt-1 font-mono text-lg text-[#4B5320]">O(Σ + n × L)</p>
                <p className="mt-1 text-xs text-[#7A8650]">L = max code length</p>
              </div>
            </div>
          </div>
        </section>

        {currentStep && (
          <StepExplanationCard
            operation={
              currentStep.result === "completed"
                ? "Huffman Tree & Codes Complete"
                : "Merge Two Lowest-Frequency Nodes"
            }
            why="Merging the two least frequent symbols first pushes rare characters deeper so frequent characters get shorter bit codes."
            details={[
              currentStep.explanation,
              `Unique symbols = ${currentStep.uniqueChars}, merges = ${currentStep.merges}, comparisons = ${currentStep.comparisons}.`,
            ]}
            nextStep={
              currentStep.result === "completed"
                ? "Prefix-free binary codes are ready."
                : "Repeat until a single root tree remains, then assign 0/1 codes."
            }
            timeComplexity="O(n + k log k)"
          />
        )}

        {resultMessage && (
          <div className="mt-4 rounded-xl border border-[#AAB76A] bg-[#F7F1DD] p-3">
            <p className="text-sm font-medium text-[#4B5320]">{resultMessage}</p>
          </div>
        )}

        {encodedText && (
          <div className="mt-6 rounded-xl border border-[#D8CCA3] bg-[#F7F1DD] p-4">
            <h3 className="text-lg font-semibold text-[#4B5320]">Encoded Output</h3>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between items-center p-2 rounded border border-[#D8CCA3] bg-[#F1E8C7]">
                <span className="text-sm font-medium text-[#4B5320]">Original Text</span>
                <span className="text-sm font-mono text-[#556B2F] truncate max-w-[300px]" title={text}>
                  {text}
                </span>
              </div>
              <div className="flex justify-between items-center p-2 rounded border border-[#D8CCA3] bg-[#F1E8C7]">
                <span className="text-sm font-medium text-[#4B5320]">Encoded Bits</span>
                <span className="text-sm font-mono text-[#556B2F] truncate max-w-[300px]" title={encodedText}>
                  {encodedText}
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm text-[#556B2F]">
              Tree/header storage overhead is excluded from compression calculations.
            </p>
          </div>
        )}

        <BeginnerGuidePanel guide={GREEDY_DP_BEGINNER_GUIDES["huffman-coding"]} />
      </div>
    </main>
  );
}
