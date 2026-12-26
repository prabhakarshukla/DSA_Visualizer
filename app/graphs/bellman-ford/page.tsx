"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play, Plus, RotateCcw, Shuffle, Trash2, Zap, Download, ChevronRight, ChevronDown, Info } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { GRAPH_COLORS, NODE_RADIUS, EDGE_STROKE_WIDTH, EDGE_STROKE_WIDTH_ACTIVE, generateNodePosition } from "@/components/graph-engine";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { useVoiceStepSync } from "@/components/voice/voice-provider";
import { GRAPH_BEGINNER_GUIDES } from "@/lib/learning/graphs";
import {
  BELLMAN_FORD_PSEUDOCODE,
  BellmanFordOperation,
  buildEdgeOperation,
  formatDistanceValue,
  getPseudocodeLineForOperation,
} from "@/lib/algorithms/bellman-ford-helpers";
import { pseudoRandom } from "@/lib/utils";

type GraphNode = {
  id: number;
  x: number;
  y: number;
};

type WeightedEdge = {
  from: number;
  to: number;
  weight: number;
};

type AlgorithmState = "idle" | "running" | "paused" | "completed";
type SpeedLevel = "slow" | "medium" | "fast";

type Point = {
  x: number;
  y: number;
};

type EdgeGeometry = {
  path: string;
  arrowPoints: string;
  label: Point;
};

type VisualizationStep = {
  explanation: string;
  type?: "init" | "select" | "relax" | "skip" | "complete" | "cycle";
  timestamp: number;
};

type TimelineSnapshot = {
  stepNumber: number;
  explanation: string;
  currentNode: number | null;
  activeEdge: WeightedEdge | null;
  relaxingEdge: WeightedEdge | null;
  updatedNode: number | null;
  processedEdges: string[];
  relaxationCounter: number;
  successfulUpdates: number;
  iteration: number;
  activePseudocodeLine: number | null;
  operation: BellmanFordOperation;
  distances: Record<number, number>;
  previousNodes: Record<number, number | null>;
  completionMessage: string;
  hasNegativeCycle: boolean;
  cycleNodes: number[];
  cycleEdges: WeightedEdge[];
};

const NODE_RADIUS_LOCAL = NODE_RADIUS;
const ARROW_GAP = 6;
const ARROW_LENGTH = 14;
const ARROW_WIDTH = 11;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getSpeedMultiplier = (speedLevel: SpeedLevel) => {
  switch (speedLevel) {
    case "slow":
      return 1.8;
    case "medium":
      return 1;
    case "fast":
      return 0.5;
  }
};

const getArrowPoints = (tip: Point, angle: number) => {
  const direction = { x: Math.cos(angle), y: Math.sin(angle) };
  const normal = { x: -direction.y, y: direction.x };
  const base = {
    x: tip.x - direction.x * ARROW_LENGTH,
    y: tip.y - direction.y * ARROW_LENGTH,
  };

  return [
    tip,
    {
      x: base.x + normal.x * (ARROW_WIDTH / 2),
      y: base.y + normal.y * (ARROW_WIDTH / 2),
    },
    {
      x: base.x - normal.x * (ARROW_WIDTH / 2),
      y: base.y - normal.y * (ARROW_WIDTH / 2),
    },
  ]
    .map((point) => `${point.x},${point.y}`)
    .join(" ");
};

const getEdgeGeometry = (from: Point, to: Point): EdgeGeometry | null => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= NODE_RADIUS_LOCAL * 2) return null;

  const unit = { x: dx / distance, y: dy / distance };
  const start = {
    x: from.x + unit.x * NODE_RADIUS_LOCAL,
    y: from.y + unit.y * NODE_RADIUS_LOCAL,
  };
  const end = {
    x: to.x - unit.x * (NODE_RADIUS_LOCAL + ARROW_GAP),
    y: to.y - unit.y * (NODE_RADIUS_LOCAL + ARROW_GAP),
  };
  const angle = Math.atan2(end.y - start.y, end.x - start.x);

  return {
    path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
    arrowPoints: getArrowPoints(end, angle),
    label: {
      x: (start.x + end.x) / 2,
      y: (start.y + end.y) / 2,
    },
  };
};

const getNegativeCycleNodes = (previousNodes: Record<number, number | null>, startNode: number, nodeCount: number) => {
  let current = startNode;

  for (let i = 0; i < nodeCount; i += 1) {
    const parent = previousNodes[current];
    if (parent === null || parent === undefined) break;
    current = parent;
  }

  const cycleNodes: number[] = [];
  const seen = new Set<number>();
  let walker: number | null = current;

  while (walker !== null && !seen.has(walker)) {
    seen.add(walker);
    cycleNodes.unshift(walker);
    walker = previousNodes[walker] ?? null;
  }

  if (walker !== null) {
    cycleNodes.unshift(walker);
  }

  return Array.from(new Set(cycleNodes)).reverse();
};

const hasDirectedNegativeCycle = (nodes: GraphNode[], edges: WeightedEdge[]) => {
  const dist: Record<number, number> = {};
  nodes.forEach((node) => {
    dist[node.id] = 0;
  });

  for (let i = 0; i < Math.max(nodes.length - 1, 0); i += 1) {
    let updated = false;
    for (const edge of edges) {
      if (dist[edge.from] + edge.weight < dist[edge.to]) {
        dist[edge.to] = dist[edge.from] + edge.weight;
        updated = true;
      }
    }
    if (!updated) break;
  }

  for (const edge of edges) {
    if (dist[edge.from] + edge.weight < dist[edge.to]) {
      return true;
    }
  }

  return false;
};

export default function BellmanFordPage() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<WeightedEdge[]>([]);
  const [nextNodeId, setNextNodeId] = useState(1);
  const generateSeedRef = useRef(0);
  const [edgeFrom, setEdgeFrom] = useState<number | null>(null);
  const [edgeTo, setEdgeTo] = useState<number | null>(null);
  const [weightInput, setWeightInput] = useState("");
  const [showWeightInput, setShowWeightInput] = useState(false);
  const [sourceNode, setSourceNode] = useState<number | null>(null);
  const [draggingNode, setDraggingNode] = useState<number | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<SpeedLevel>("medium");
  const [steps, setSteps] = useState<VisualizationStep[]>([
    { explanation: "Build a directed weighted graph and start Bellman-Ford.", timestamp: 0, type: "init" },
  ]);
  const [distances, setDistances] = useState<Record<number, number>>({});
  const [previousNodes, setPreviousNodes] = useState<Record<number, number | null>>({});
  const [currentNode, setCurrentNode] = useState<number | null>(null);
  const [activeEdge, setActiveEdge] = useState<WeightedEdge | null>(null);
  const [relaxingEdge, setRelaxingEdge] = useState<WeightedEdge | null>(null);
  const [updatedNode, setUpdatedNode] = useState<number | null>(null);
  const [processedEdges, setProcessedEdges] = useState<string[]>([]);
  const [relaxationCounter, setRelaxationCounter] = useState(0);
  const [successfulUpdates, setSuccessfulUpdates] = useState(0);
  const [iteration, setIteration] = useState(0);
  const [activePseudocodeLine, setActivePseudocodeLine] = useState<number | null>(null);
  const [currentOperation, setCurrentOperation] = useState<BellmanFordOperation>({
    kind: "idle",
    summary: "Add a source node and start the algorithm.",
  });
  const [showPseudocode, setShowPseudocode] = useState(true);
  const [showDistances, setShowDistances] = useState(true);
  const [showAlgorithmGuide, setShowAlgorithmGuide] = useState(false);
  const [finalDistance, setFinalDistance] = useState<number | null>(null);
  const [hasNegativeCycle, setHasNegativeCycle] = useState(false);
  const [cycleNodes, setCycleNodes] = useState<number[]>([]);
  const [cycleEdges, setCycleEdges] = useState<WeightedEdge[]>([]);
  const [completionMessage, setCompletionMessage] = useState("");
  const [currentStepMessage, setCurrentStepMessage] = useState("Add a source node and start the algorithm.");
  const [timelineSteps, setTimelineSteps] = useState<TimelineSnapshot[]>([]);
  const [currentTimelineIndex, setCurrentTimelineIndex] = useState(0);
  const [isAutoplay, setIsAutoplay] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const pauseRef = useRef(false);
  const cancelRef = useRef(false);
  const runIdRef = useRef(0);
  const speedRef = useRef<SpeedLevel>("medium");

  const svgWidth = 700;
  const svgHeight = 460;

  const isRunning = algorithmState === "running";
  const isPaused = algorithmState === "paused";
  const isLocked = isRunning || isPaused || isAutoplay;

  useVoiceStepSync({
    key:
      algorithmState !== "idle" && currentStepMessage
        ? `bf-${currentTimelineIndex}-${processedEdges.length}-${currentStepMessage}`
        : null,
    title: "Bellman-Ford",
    text: currentStepMessage,
    source: "graph",
    isPaused,
    isIdle: algorithmState === "idle",
  });
  const progressPercentage =
    nodes.length === 0 || algorithmState === "idle"
      ? 0
      : algorithmState === "completed"
        ? 100
        : Math.min(
            99,
            Math.max(
              0,
              Math.round(
                (processedEdges.length / Math.max(edges.length * Math.max(nodes.length, 1), 1)) * 100
              )
            )
          );
  const statusMessage = isRunning ? "Relaxing edges..." : isPaused ? "Paused" : algorithmState === "completed" ? "Completed" : "Ready";
  const displayedDistances = Object.keys(distances).length > 0 ? distances : Object.fromEntries(nodes.map((node) => [node.id, Infinity]));
  const nodeIds = useMemo(() => nodes.map((node) => node.id).sort((a, b) => a - b), [nodes]);
  const isGraphEditable = !isLocked;
  const hasNegativeWeights = useMemo(() => edges.some((edge) => edge.weight < 0), [edges]);
  const generatedGraphStats = useMemo(() => {
    const minWeight = edges.length > 0 ? Math.min(...edges.map((edge) => edge.weight)) : 0;
    const maxWeight = edges.length > 0 ? Math.max(...edges.map((edge) => edge.weight)) : 0;
    return { minWeight, maxWeight };
  }, [edges]);
  const shortestPathEdges = useMemo(() => {
    if (sourceNode === null || Object.keys(previousNodes).length === 0 || hasNegativeCycle) return [];

    return edges.filter((edge) => previousNodes[edge.to] === edge.from);
  }, [edges, previousNodes, sourceNode, hasNegativeCycle]);
  const shortestPathNodeIds = useMemo(() => {
    const pathNodes = new Set<number>();
    if (sourceNode !== null && nodeIds.length > 0 && !hasNegativeCycle) {
      pathNodes.add(sourceNode);
    }
    shortestPathEdges.forEach((edge) => {
      pathNodes.add(edge.from);
      pathNodes.add(edge.to);
    });
    return pathNodes;
  }, [shortestPathEdges, sourceNode, nodeIds.length, hasNegativeCycle]);
  const displayedTimelineStep = timelineSteps[currentTimelineIndex] ?? null;
  const negativeCycleNodeSet = useMemo(() => new Set(cycleNodes), [cycleNodes]);
  const shortestPathEdgeSet = useMemo(() => new Set(shortestPathEdges.map((edge) => `${edge.from}-${edge.to}`)), [shortestPathEdges]);

  const applyTimelineSnapshot = (snapshot: TimelineSnapshot) => {
    setCurrentNode(snapshot.currentNode);
    setActiveEdge(snapshot.activeEdge);
    setRelaxingEdge(snapshot.relaxingEdge);
    setUpdatedNode(snapshot.updatedNode);
    setProcessedEdges(snapshot.processedEdges);
    setRelaxationCounter(snapshot.relaxationCounter);
    setSuccessfulUpdates(snapshot.successfulUpdates);
    setIteration(snapshot.iteration);
    setActivePseudocodeLine(snapshot.activePseudocodeLine);
    setCurrentOperation(snapshot.operation);
    setDistances(snapshot.distances);
    setPreviousNodes(snapshot.previousNodes);
    setCompletionMessage(snapshot.completionMessage);
    setHasNegativeCycle(snapshot.hasNegativeCycle);
    setCycleNodes(snapshot.cycleNodes);
    setCycleEdges(snapshot.cycleEdges);
    setCurrentStepMessage(snapshot.explanation);
  };

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      cancelRef.current = true;
      pauseRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isAutoplay || timelineSteps.length === 0) return;

    const interval = setInterval(() => {
      setCurrentTimelineIndex((prevIndex) => {
        if (prevIndex >= timelineSteps.length - 1) {
          setIsAutoplay(false);
          return prevIndex;
        }

        const nextIndex = prevIndex + 1;
        applyTimelineSnapshot(timelineSteps[nextIndex]);
        return nextIndex;
      });
    }, speed === "slow" ? 2200 : speed === "medium" ? 1400 : 800);

    return () => clearInterval(interval);
  }, [isAutoplay, timelineSteps, speed]);

  const speedSleep = (ms: number) => sleep(ms * getSpeedMultiplier(speedRef.current));

  const resetAlgorithmState = () => {
    runIdRef.current += 1;
    cancelRef.current = true;
    pauseRef.current = false;
    setIsAutoplay(false);
    setAlgorithmState("idle");
    setSteps([
      { explanation: "Build a directed weighted graph and start Bellman-Ford.", timestamp: 0, type: "init" },
    ]);
    setDistances({});
    setPreviousNodes({});
    setCurrentNode(null);
    setActiveEdge(null);
    setRelaxingEdge(null);
    setUpdatedNode(null);
    setProcessedEdges([]);
    setRelaxationCounter(0);
    setSuccessfulUpdates(0);
    setIteration(0);
    setActivePseudocodeLine(null);
    setCurrentOperation({
      kind: "idle",
      summary: "Add a source node and start the algorithm.",
    });
    setFinalDistance(null);
    setHasNegativeCycle(false);
    setCycleNodes([]);
    setCycleEdges([]);
    setCompletionMessage("");
    setCurrentStepMessage("Add a source node and start the algorithm.");
    setTimelineSteps([]);
    setCurrentTimelineIndex(0);
  };

  const captureTimelineSnapshot = (stepNumber: number, explanation: string, nextState?: Partial<TimelineSnapshot>) => {
    const snapshot: TimelineSnapshot = {
      stepNumber,
      explanation,
      currentNode,
      activeEdge,
      relaxingEdge,
      updatedNode,
      processedEdges: [...processedEdges],
      relaxationCounter,
      successfulUpdates,
      iteration,
      activePseudocodeLine,
      operation: currentOperation,
      distances: { ...distances },
      previousNodes: { ...previousNodes },
      completionMessage,
      hasNegativeCycle,
      cycleNodes: [...cycleNodes],
      cycleEdges: [...cycleEdges],
      ...nextState,
    };
    setTimelineSteps((prev) => [...prev, snapshot]);
    setCurrentTimelineIndex((prev) => prev + 1);
  };

  const handlePreviousStep = () => {
    if (timelineSteps.length === 0 || currentTimelineIndex <= 0) return;
    const nextIndex = currentTimelineIndex - 1;
    setCurrentTimelineIndex(nextIndex);
    applyTimelineSnapshot(timelineSteps[nextIndex]);
  };

  const handleNextStep = () => {
    if (timelineSteps.length === 0 || currentTimelineIndex >= timelineSteps.length - 1) return;
    const nextIndex = currentTimelineIndex + 1;
    setCurrentTimelineIndex(nextIndex);
    applyTimelineSnapshot(timelineSteps[nextIndex]);
  };

  const toggleAutoplay = () => {
    if (timelineSteps.length === 0) return;
    if (!isAutoplay && currentTimelineIndex >= timelineSteps.length - 1) {
      setCurrentTimelineIndex(0);
      applyTimelineSnapshot(timelineSteps[0]);
    }
    setIsAutoplay((prev) => !prev);
  };

  const applyGraphPreset = (preset: "simple-dag" | "course-scheduling" | "task-dependency" | "build-dependency") => {
    if (isLocked) return;

    const presetData: Record<typeof preset, { nodes: GraphNode[]; edges: WeightedEdge[]; source: number }> = {
      "simple-dag": {
        nodes: Array.from({ length: 5 }, (_, index) => {
          const position = generateNodePosition(5, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 2, weight: 4 },
          { from: 1, to: 3, weight: 2 },
          { from: 2, to: 4, weight: 1 },
          { from: 3, to: 4, weight: 3 },
          { from: 4, to: 5, weight: 2 },
        ],
        source: 1,
      },
      "course-scheduling": {
        nodes: Array.from({ length: 6 }, (_, index) => {
          const position = generateNodePosition(6, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 3, weight: 1 },
          { from: 1, to: 4, weight: 2 },
          { from: 2, to: 4, weight: 2 },
          { from: 3, to: 5, weight: 1 },
          { from: 4, to: 6, weight: 3 },
          { from: 5, to: 6, weight: 1 },
        ],
        source: 1,
      },
      "task-dependency": {
        nodes: Array.from({ length: 6 }, (_, index) => {
          const position = generateNodePosition(6, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 2, weight: 3 },
          { from: 1, to: 3, weight: 6 },
          { from: 2, to: 4, weight: -2 },
          { from: 3, to: 4, weight: 1 },
          { from: 4, to: 5, weight: 4 },
          { from: 5, to: 6, weight: 2 },
        ],
        source: 1,
      },
      "build-dependency": {
        nodes: Array.from({ length: 7 }, (_, index) => {
          const position = generateNodePosition(7, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 2, weight: 5 },
          { from: 1, to: 3, weight: 1 },
          { from: 2, to: 4, weight: 2 },
          { from: 2, to: 5, weight: -1 },
          { from: 3, to: 5, weight: 4 },
          { from: 4, to: 6, weight: 3 },
          { from: 5, to: 6, weight: 2 },
          { from: 6, to: 7, weight: 1 },
        ],
        source: 1,
      },
    };

    const nextGraph = presetData[preset];
    setNodes(nextGraph.nodes);
    setEdges(nextGraph.edges);
    setNextNodeId(nextGraph.nodes.length + 1);
    setSourceNode(nextGraph.source);
    setEdgeFrom(null);
    setEdgeTo(null);
    setWeightInput("");
    setShowWeightInput(false);
    resetAlgorithmState();
    setSteps([
      { explanation: `Loaded the ${preset.replace(/-/g, " ")} preset.`, timestamp: Date.now(), type: "init" },
      { explanation: `Source node set to ${nextGraph.source}.`, timestamp: Date.now(), type: "init" },
    ]);
  };

  const applyBellmanPreset = (preset: "positive" | "negative" | "cycle" | "mixed") => {
    if (isLocked) return;

    const presets: Record<typeof preset, { nodes: GraphNode[]; edges: WeightedEdge[]; source: number }> = {
      positive: {
        nodes: Array.from({ length: 5 }, (_, index) => {
          const position = generateNodePosition(5, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 2, weight: 4 },
          { from: 1, to: 3, weight: 2 },
          { from: 2, to: 4, weight: 3 },
          { from: 3, to: 4, weight: 1 },
          { from: 4, to: 5, weight: 5 },
        ],
        source: 1,
      },
      negative: {
        nodes: Array.from({ length: 5 }, (_, index) => {
          const position = generateNodePosition(5, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 2, weight: 6 },
          { from: 1, to: 3, weight: 7 },
          { from: 2, to: 3, weight: 8 },
          { from: 2, to: 4, weight: 5 },
          { from: 2, to: 5, weight: -4 },
          { from: 3, to: 4, weight: -3 },
          { from: 4, to: 5, weight: 9 },
        ],
        source: 1,
      },
      cycle: {
        nodes: Array.from({ length: 4 }, (_, index) => {
          const position = generateNodePosition(4, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 2, weight: 1 },
          { from: 2, to: 3, weight: -2 },
          { from: 3, to: 4, weight: -2 },
          { from: 4, to: 2, weight: -1 },
        ],
        source: 1,
      },
      mixed: {
        nodes: Array.from({ length: 6 }, (_, index) => {
          const position = generateNodePosition(6, index);
          return { id: index + 1, x: position.x, y: position.y };
        }),
        edges: [
          { from: 1, to: 2, weight: 5 },
          { from: 1, to: 3, weight: 2 },
          { from: 2, to: 4, weight: -3 },
          { from: 3, to: 4, weight: 4 },
          { from: 4, to: 5, weight: 1 },
          { from: 5, to: 6, weight: -2 },
          { from: 6, to: 3, weight: 1 },
        ],
        source: 1,
      },
    };

    const nextGraph = presets[preset];
    setNodes(nextGraph.nodes);
    setEdges(nextGraph.edges);
    setNextNodeId(nextGraph.nodes.length + 1);
    setSourceNode(nextGraph.source);
    setEdgeFrom(null);
    setEdgeTo(null);
    setWeightInput("");
    setShowWeightInput(false);
    resetAlgorithmState();
    setSteps([
      { explanation: `Loaded the ${preset} preset.`, timestamp: 0, type: "init" },
      { explanation: `Source node set to ${nextGraph.source}.`, timestamp: 0, type: "init" },
    ]);
  };

  const generateRandomGraph = () => {
    if (isLocked) return;

    const nodeCount = 7;
    const newNodes = Array.from({ length: nodeCount }, (_, index) => {
      const position = generateNodePosition(nodeCount, index);
      return { id: index + 1, x: position.x, y: position.y };
    });

    const newEdges: WeightedEdge[] = [];
    for (let from = 1; from <= nodeCount; from += 1) {
      for (let to = 1; to <= nodeCount; to += 1) {
        if (from === to) continue;
        if (pseudoRandom(generateSeedRef.current++) < 0.28) {
          const weight = Math.floor(pseudoRandom(generateSeedRef.current++) * 16) - 5;
          const exists = newEdges.some((edge) => edge.from === from && edge.to === to);
          if (!exists) {
            newEdges.push({ from, to, weight });
          }
        }
      }
    }

    if (newEdges.length < nodeCount + 2) {
      for (let i = 1; i < nodeCount; i += 1) {
        if (!newEdges.some((edge) => edge.from === i && edge.to === i + 1)) {
          newEdges.push({ from: i, to: i + 1, weight: Math.floor(pseudoRandom(generateSeedRef.current++) * 11) - 2 });
        }
      }
    }

    setNodes(newNodes);
    setEdges(newEdges);
    setNextNodeId(nodeCount + 1);
    setSourceNode(1);
    setEdgeFrom(null);
    setEdgeTo(null);
    setWeightInput("");
    setShowWeightInput(false);
    resetAlgorithmState();
    setSteps([{ explanation: "Generated a random directed weighted graph.", timestamp: Date.now(), type: "init" }]);
  };

  const handleAddNode = () => {
    if (!isGraphEditable) return;
    const position = generateNodePosition(nodes.length + 1, nodes.length);
    const newNode = { id: nextNodeId, x: position.x, y: position.y };
    setNodes((prev) => [...prev, newNode]);
    setNextNodeId((prev) => prev + 1);
    resetAlgorithmState();
  };

  const handleClearGraph = () => {
    if (!isGraphEditable) return;
    setNodes([]);
    setEdges([]);
    setNextNodeId(1);
    setSourceNode(null);
    setEdgeFrom(null);
    setEdgeTo(null);
    setWeightInput("");
    setShowWeightInput(false);
    resetAlgorithmState();
  };

  const handleDeleteSelectedNode = () => {
    if (!isGraphEditable || edgeFrom === null || edgeTo !== null) return;
    const nodeId = edgeFrom;
    setNodes((prev) => prev.filter((node) => node.id !== nodeId));
    setEdges((prev) => prev.filter((edge) => edge.from !== nodeId && edge.to !== nodeId));
    if (sourceNode === nodeId) setSourceNode(null);
    setEdgeFrom(null);
    setEdgeTo(null);
    resetAlgorithmState();
  };

  const handleConnectNodes = () => {
    if (!isGraphEditable || edgeFrom === null || edgeTo === null || edgeFrom === edgeTo) return;
    setShowWeightInput(true);
  };

  const handleAddEdge = () => {
    if (edgeFrom === null || edgeTo === null) return;
    const weight = parseInt(weightInput, 10);
    if (Number.isNaN(weight)) return;

    const exists = edges.some((edge) => edge.from === edgeFrom && edge.to === edgeTo);
    if (!exists) {
      setEdges((prev) => [...prev, { from: edgeFrom, to: edgeTo, weight }]);
      resetAlgorithmState();
    }

    setEdgeFrom(null);
    setEdgeTo(null);
    setWeightInput("");
    setShowWeightInput(false);
  };

  const handleRemoveEdge = () => {
    if (!isGraphEditable || edgeFrom === null || edgeTo === null) return;
    setEdges((prev) => prev.filter((edge) => !(edge.from === edgeFrom && edge.to === edgeTo)));
    setEdgeFrom(null);
    setEdgeTo(null);
    setWeightInput("");
    setShowWeightInput(false);
    resetAlgorithmState();
  };

  const handleSvgMouseDown = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!isGraphEditable) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    for (const node of nodes) {
      const distance = Math.hypot(x - node.x, y - node.y);
      if (distance < 5) {
        setDraggingNode(node.id);
        setDragStart({ x: x - node.x, y: y - node.y });
        return;
      }
    }
  };

  const handleSvgMouseMove = (event: React.MouseEvent<SVGSVGElement>) => {
    if (draggingNode === null) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100 - dragStart.x;
    const y = ((event.clientY - rect.top) / rect.height) * 100 - dragStart.y;

    setNodes((prev) =>
      prev.map((node) =>
        node.id === draggingNode ? { ...node, x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) } : node
      )
    );
  };

  const handleSvgMouseUp = () => {
    setDraggingNode(null);
  };

  const handleSvgClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!isGraphEditable || draggingNode !== null) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    for (const node of nodes) {
      const distance = Math.hypot(x - node.x, y - node.y);
      if (distance < 5) {
        if (edgeFrom === node.id) {
          setEdgeFrom(null);
          setEdgeTo(null);
          setShowWeightInput(false);
        } else if (edgeFrom === null) {
          setEdgeFrom(node.id);
          setEdgeTo(null);
          setShowWeightInput(false);
        } else if (edgeTo === node.id) {
          setEdgeTo(null);
          setShowWeightInput(false);
        } else {
          setEdgeTo(node.id);
        }
        return;
      }
    }
  };

  const waitGate = async (ms: number) => {
    const expectedRunId = runIdRef.current;
    await speedSleep(ms);
    while (pauseRef.current && !cancelRef.current && runIdRef.current === expectedRunId) {
      await sleep(200);
    }
    return !cancelRef.current && runIdRef.current === expectedRunId;
  };

  const buildSnapshot = (nextState: Partial<TimelineSnapshot>): TimelineSnapshot => ({
    stepNumber: nextState.stepNumber ?? timelineSteps.length + 1,
    explanation: nextState.explanation ?? currentStepMessage,
    currentNode: nextState.currentNode ?? currentNode,
    activeEdge: nextState.activeEdge ?? activeEdge,
    relaxingEdge: nextState.relaxingEdge ?? relaxingEdge,
    updatedNode: nextState.updatedNode ?? updatedNode,
    processedEdges: nextState.processedEdges ?? [...processedEdges],
    relaxationCounter: nextState.relaxationCounter ?? relaxationCounter,
    successfulUpdates: nextState.successfulUpdates ?? successfulUpdates,
    iteration: nextState.iteration ?? iteration,
    activePseudocodeLine: nextState.activePseudocodeLine !== undefined ? nextState.activePseudocodeLine : activePseudocodeLine,
    operation: nextState.operation ?? currentOperation,
    distances: nextState.distances ?? { ...distances },
    previousNodes: nextState.previousNodes ?? { ...previousNodes },
    completionMessage: nextState.completionMessage ?? completionMessage,
    hasNegativeCycle: nextState.hasNegativeCycle ?? hasNegativeCycle,
    cycleNodes: nextState.cycleNodes ?? [...cycleNodes],
    cycleEdges: nextState.cycleEdges ?? [...cycleEdges],
  });

  const runBellmanFord = async () => {
    if (isLocked || nodes.length === 0 || sourceNode === null) return;

    runIdRef.current += 1;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");
    setSteps([{ explanation: "Starting Bellman-Ford shortest path computation.", timestamp: Date.now(), type: "init" }]);
    setCurrentStepMessage("Initializing distances.");

    const dist: Record<number, number> = {};
    const prev: Record<number, number | null> = {};
    nodes.forEach((node) => {
      dist[node.id] = Infinity;
      prev[node.id] = null;
    });
    dist[sourceNode] = 0;

    setDistances({ ...dist });
    setPreviousNodes({ ...prev });
    setCurrentNode(sourceNode);
    setActiveEdge(null);
    setRelaxingEdge(null);
    setUpdatedNode(null);
    setProcessedEdges([]);
    setRelaxationCounter(0);
    setSuccessfulUpdates(0);
    setIteration(0);
    const initOp: BellmanFordOperation = {
      kind: "init",
      sourceNode,
      vertexCount: nodes.length,
    };
    const initLine = getPseudocodeLineForOperation(initOp);
    setCurrentOperation(initOp);
    setActivePseudocodeLine(initLine);
    setFinalDistance(null);
    setHasNegativeCycle(false);
    setCycleNodes([]);
    setCycleEdges([]);
    setCompletionMessage("");

    const initExplanation = `Source node ${sourceNode} set to distance 0; all other vertices set to ∞.`;
    const history: VisualizationStep[] = [
      { explanation: initExplanation, timestamp: Date.now(), type: "init" },
    ];
    setSteps(history);
    setCurrentStepMessage(initExplanation);
    const initSnapshot = buildSnapshot({
      stepNumber: 1,
      explanation: initExplanation,
      currentNode: sourceNode,
      activeEdge: null,
      relaxingEdge: null,
      updatedNode: null,
      processedEdges: [],
      relaxationCounter: 0,
      successfulUpdates: 0,
      iteration: 0,
      activePseudocodeLine: initLine,
      operation: initOp,
      distances: { ...dist },
      previousNodes: { ...prev },
      completionMessage: "",
      hasNegativeCycle: false,
      cycleNodes: [],
      cycleEdges: [],
    });
    setTimelineSteps([initSnapshot]);
    setCurrentTimelineIndex(0);

    if (!(await waitGate(700))) return;

    const totalIterations = Math.max(nodes.length - 1, 1);
    let localProcessedEdges: string[] = [];
    let localRelaxationCounter = 0;
    let localSuccessfulUpdates = 0;

    for (let i = 0; i < totalIterations; i += 1) {
      const passStartOp: BellmanFordOperation = {
        kind: "pass-start",
        pass: i + 1,
        totalPasses: totalIterations,
        edgeCount: edges.length,
      };
      const passStartLine = getPseudocodeLineForOperation(passStartOp);
      let updatedInPass = 0;

      setIteration(i + 1);
      setCurrentOperation(passStartOp);
      setActivePseudocodeLine(passStartLine);
      setCurrentStepMessage(`Relaxation pass ${i + 1} of ${totalIterations}: checking all ${edges.length} edges.`);
      setSteps((prevSteps) => [...prevSteps, { explanation: `Pass ${i + 1}: relax all edges.`, timestamp: Date.now(), type: "select" }]);
      setTimelineSteps((timelinePrev) => {
        const next = [
          ...timelinePrev,
          buildSnapshot({
            stepNumber: timelinePrev.length + 1,
            explanation: `Pass ${i + 1} of ${totalIterations}: checking all ${edges.length} edges.`,
            currentNode: null,
            activeEdge: null,
            relaxingEdge: null,
            updatedNode: null,
            processedEdges: [...localProcessedEdges],
            relaxationCounter: localRelaxationCounter,
            successfulUpdates: localSuccessfulUpdates,
            iteration: i + 1,
            activePseudocodeLine: passStartLine,
            operation: passStartOp,
            distances: { ...dist },
            previousNodes: { ...prev },
          }),
        ];
        setCurrentTimelineIndex(next.length - 1);
        return next;
      });

      for (const edge of edges) {
        if (!(await waitGate(350))) return;

        localRelaxationCounter += 1;
        localProcessedEdges = [...localProcessedEdges, `${edge.from}-${edge.to}-${i}`];
        setRelaxationCounter(localRelaxationCounter);
        setProcessedEdges(localProcessedEdges);
        setCurrentNode(edge.from);
        setActiveEdge(edge);
        setRelaxingEdge(edge);
        setUpdatedNode(null);

        const fromDistance = dist[edge.from];
        const currentDistance = dist[edge.to];
        const edgeOp = buildEdgeOperation(edge.from, edge.to, edge.weight, fromDistance, currentDistance);
        const edgeLine = getPseudocodeLineForOperation(edgeOp);
        setCurrentOperation(edgeOp);
        setActivePseudocodeLine(edgeLine);

        const explanation = fromDistance === Infinity
          ? `Checking edge ${edge.from} → ${edge.to}: node ${edge.from} has distance ∞ (unreachable), so distance to node ${edge.to} remains unchanged.`
          : edgeOp.updated
            ? `Checking edge ${edge.from} → ${edge.to}: ${fromDistance} + (${edge.weight}) = ${edgeOp.candidateDistance} < ${formatDistanceValue(currentDistance)}. Updating distance to node ${edge.to} to ${edgeOp.candidateDistance}.`
            : `Checking edge ${edge.from} → ${edge.to}: ${fromDistance} + (${edge.weight}) = ${edgeOp.candidateDistance} >= ${formatDistanceValue(currentDistance)}. Keeping existing distance.`;

        setSteps((prevSteps) => [...prevSteps, { explanation, timestamp: Date.now(), type: edgeOp.updated ? "relax" : "skip" }]);
        setCurrentStepMessage(explanation);

        if (edgeOp.updated) {
          dist[edge.to] = edgeOp.candidateDistance;
          prev[edge.to] = edge.from;
          localSuccessfulUpdates += 1;
          updatedInPass += 1;
          setDistances({ ...dist });
          setPreviousNodes({ ...prev });
          setSuccessfulUpdates(localSuccessfulUpdates);
          setUpdatedNode(edge.to);
          setFinalDistance(edgeOp.candidateDistance);
        }

        setTimelineSteps((timelinePrev) => {
          const next = [
            ...timelinePrev,
            buildSnapshot({
              stepNumber: timelinePrev.length + 1,
              explanation,
              currentNode: edge.from,
              activeEdge: edge,
              relaxingEdge: edge,
              updatedNode: edgeOp.updated ? edge.to : null,
              processedEdges: [...localProcessedEdges],
              relaxationCounter: localRelaxationCounter,
              successfulUpdates: localSuccessfulUpdates,
              iteration: i + 1,
              activePseudocodeLine: edgeLine,
              operation: edgeOp,
              distances: { ...dist },
              previousNodes: { ...prev },
            }),
          ];
          setCurrentTimelineIndex(next.length - 1);
          return next;
        });

        if (!(await waitGate(420))) return;
      }

      const passCompleteOp: BellmanFordOperation = {
        kind: "pass-complete",
        pass: i + 1,
        totalPasses: totalIterations,
        updatedInPass,
      };
      const passCompleteLine = getPseudocodeLineForOperation(passCompleteOp);
      setActiveEdge(null);
      setRelaxingEdge(null);
      setUpdatedNode(null);
      setCurrentOperation(passCompleteOp);
      setActivePseudocodeLine(passCompleteLine);
      const passCompleteMsg = updatedInPass > 0
        ? `Completed pass ${i + 1} of ${totalIterations} (${updatedInPass} distance update${updatedInPass === 1 ? "" : "s"}).`
        : `Completed pass ${i + 1} of ${totalIterations} with no distance updates.`;
      setCurrentStepMessage(passCompleteMsg);
      setSteps((prevSteps) => [...prevSteps, { explanation: passCompleteMsg, timestamp: Date.now(), type: "select" }]);

      if (!(await waitGate(250))) return;
    }

    const cycleCheckOp: BellmanFordOperation = {
      kind: "cycle-check",
      edgeCount: edges.length,
    };
    const cycleCheckLine = getPseudocodeLineForOperation(cycleCheckOp);
    setCurrentNode(null);
    setActiveEdge(null);
    setRelaxingEdge(null);
    setUpdatedNode(null);
    setIteration(totalIterations);
    setCurrentOperation(cycleCheckOp);
    setActivePseudocodeLine(cycleCheckLine);
    setCurrentStepMessage(`Running negative-cycle detection pass over all ${edges.length} edges.`);

    if (!(await waitGate(500))) return;

    for (const edge of edges) {
      const fromDistance = dist[edge.from];
      if (fromDistance !== Infinity && fromDistance + edge.weight < dist[edge.to]) {
        const candidateDistance = fromDistance + edge.weight;
        const cycleFoundOp: BellmanFordOperation = {
          kind: "cycle-found",
          from: edge.from,
          to: edge.to,
          weight: edge.weight,
          fromDistance,
          candidateDistance,
          existingDistance: dist[edge.to],
        };
        const cycleFoundLine = getPseudocodeLineForOperation(cycleFoundOp);
        const reconstructedCycleNodes = getNegativeCycleNodes(prev, edge.to, nodes.length);
        const reconstructedCycleEdges = edges.filter((candidateEdge) => reconstructedCycleNodes.some((nodeId, index) => {
          const nextNode = reconstructedCycleNodes[(index + 1) % reconstructedCycleNodes.length];
          return candidateEdge.from === nodeId && candidateEdge.to === nextNode;
        }));

        setHasNegativeCycle(true);
        setCycleNodes(reconstructedCycleNodes);
        setCycleEdges(reconstructedCycleEdges);
        setCurrentOperation(cycleFoundOp);
        setActivePseudocodeLine(cycleFoundLine);
        setCompletionMessage("Negative cycle detected. Shortest paths are undefined.");
        setSteps((prevSteps) => [...prevSteps, { explanation: "Negative cycle detected during validation pass.", timestamp: Date.now(), type: "cycle" }]);
        setCurrentStepMessage(`Negative cycle detected on edge ${edge.from} → ${edge.to}.`);
        setTimelineSteps((timelinePrev) => {
          const next = [
            ...timelinePrev,
            buildSnapshot({
              stepNumber: timelinePrev.length + 1,
              explanation: `Negative cycle detected on edge ${edge.from} → ${edge.to}.`,
              currentNode: edge.from,
              activeEdge: edge,
              relaxingEdge: null,
              updatedNode: null,
              processedEdges: [...localProcessedEdges],
              relaxationCounter: localRelaxationCounter,
              successfulUpdates: localSuccessfulUpdates,
              iteration: totalIterations,
              activePseudocodeLine: cycleFoundLine,
              operation: cycleFoundOp,
              distances: { ...dist },
              previousNodes: { ...prev },
              hasNegativeCycle: true,
              cycleNodes: reconstructedCycleNodes,
              cycleEdges: reconstructedCycleEdges,
              completionMessage: "Negative cycle detected. Shortest paths are undefined.",
            }),
          ];
          setCurrentTimelineIndex(next.length - 1);
          return next;
        });
        setAlgorithmState("completed");
        return;
      }
    }

    const reachable = nodes.filter((node) => dist[node.id] !== Infinity).length;
    const completeOp: BellmanFordOperation = {
      kind: "complete",
      sourceNode,
      reachableCount: reachable,
      vertexCount: nodes.length,
    };
    const completeLine = getPseudocodeLineForOperation(completeOp);
    setCurrentOperation(completeOp);
    setActivePseudocodeLine(completeLine);
    setCompletionMessage(`Completed. ${reachable} of ${nodes.length} nodes are reachable from source ${sourceNode}. Shortest path tree highlighted.`);
    setSteps((prevSteps) => [...prevSteps, { explanation: `Bellman-Ford completed from source ${sourceNode}.`, timestamp: Date.now(), type: "complete" }]);
    setCurrentStepMessage(`Completed. Shortest paths computed from node ${sourceNode}.`);
    setTimelineSteps((timelinePrev) => {
      const next = [
        ...timelinePrev,
        buildSnapshot({
          stepNumber: timelinePrev.length + 1,
          explanation: `Bellman-Ford completed from source ${sourceNode}.`,
          currentNode: null,
          activeEdge: null,
          relaxingEdge: null,
          updatedNode: null,
          processedEdges: [...localProcessedEdges],
          relaxationCounter: localRelaxationCounter,
          successfulUpdates: localSuccessfulUpdates,
          iteration: totalIterations,
          activePseudocodeLine: completeLine,
          operation: completeOp,
          distances: { ...dist },
          previousNodes: { ...prev },
          completionMessage: `Completed. ${reachable} of ${nodes.length} nodes are reachable from source ${sourceNode}. Shortest path tree highlighted.`,
        }),
      ];
      setCurrentTimelineIndex(next.length - 1);
      return next;
    });
    setAlgorithmState("completed");
  };

  const handlePause = () => {
    if (!isRunning) return;
    pauseRef.current = true;
    setAlgorithmState("paused");
    setCurrentStepMessage("Paused.");
  };

  const handleResume = () => {
    if (!isPaused) return;
    pauseRef.current = false;
    setAlgorithmState("running");
    setCurrentStepMessage("Resumed.");
  };

  const timelineProgress =
    timelineSteps.length === 0
      ? 0
      : algorithmState === "running"
        ? progressPercentage
        : algorithmState === "completed" && currentTimelineIndex >= timelineSteps.length - 1
          ? 100
          : Math.min(
              99,
              Math.max(0, Math.round(((currentTimelineIndex + 1) / timelineSteps.length) * 100))
            );

  const handleDownloadOrder = () => {
    if (nodes.length === 0) return;
    const ordered = nodeIds.map((id) => `${id}: ${displayedDistances[id] === Infinity ? "∞" : displayedDistances[id]}`);
    const blob = new Blob([`Bellman-Ford Distances\n${ordered.join("\n")}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "bellman-ford-distances.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/graphs" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to graphs
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">Bellman-Ford Algorithm Visualizer</h1>
              <p className="mt-3 max-w-3xl text-[#556B2F]">Visualize shortest path computation with support for negative edge weights.</p>
            </div>
            <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-3 text-right shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7D8F3B]">Status</p>
              <p className="text-sm font-semibold text-[#4B5320]">{statusMessage}</p>
            </div>
          </div>
        </section>

        {hasNegativeCycle && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 shadow-sm">
            Negative Weight Cycle Detected.
          </motion.div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#4B5320]">Graph Visualization</h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#556B2F]">
                  <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 font-semibold">Directed weighted graph</span>
                  <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 font-semibold">Negative weights supported</span>
                </div>
              </div>

              <div className="mt-4 grid gap-3 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4 xl:grid-cols-4">
                <div className="space-y-2 xl:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Edit Graph</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleAddNode} disabled={!isGraphEditable} className="rounded-xl bg-[#9CA763] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#7D8F3B] disabled:opacity-60">
                      <Plus className="mr-1 inline h-4 w-4" /> Add Node
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleConnectNodes} disabled={!isGraphEditable || edgeFrom === null || edgeTo === null} className="rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F] disabled:opacity-60">
                      <Zap className="mr-1 inline h-4 w-4" /> Add Edge
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleRemoveEdge} disabled={!isGraphEditable || edgeFrom === null || edgeTo === null} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">
                      <Trash2 className="mr-1 inline h-4 w-4" /> Remove
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleDeleteSelectedNode} disabled={!isGraphEditable || edgeFrom === null || edgeTo !== null} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">
                      <Trash2 className="mr-1 inline h-4 w-4" /> Delete
                    </motion.button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Algorithm</p>
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button whileTap={{ scale: 0.98 }} onClick={runBellmanFord} disabled={isLocked || nodes.length === 0 || sourceNode === null} className="rounded-xl bg-[#7D8F3B] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#556B2F] disabled:opacity-60">
                      <Play className="mr-1 inline h-4 w-4" /> Start
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handlePause} disabled={!isRunning} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">
                      <Pause className="mr-1 inline h-4 w-4" /> Pause
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleResume} disabled={!isPaused} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">
                      <Play className="mr-1 inline h-4 w-4" /> Resume
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={resetAlgorithmState} disabled={isLocked} className="rounded-xl border border-[#7D8F3B] bg-white px-3 py-2 text-xs font-semibold text-[#7D8F3B] transition hover:bg-[#F1E8C7] disabled:opacity-60">
                      <RotateCcw className="mr-1 inline h-4 w-4" /> Reset
                    </motion.button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Graph Tools</p>
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button whileTap={{ scale: 0.98 }} onClick={generateRandomGraph} disabled={!isGraphEditable} className="rounded-xl bg-[#9CA763] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#7D8F3B] disabled:opacity-60">
                      <Shuffle className="mr-1 inline h-4 w-4" /> Random Graph
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleClearGraph} disabled={!isGraphEditable} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-semibold text-[#7D8F3B] transition hover:bg-[#F1E8C7] disabled:opacity-60">
                      <RotateCcw className="mr-1 inline h-4 w-4" /> Clear
                    </motion.button>
                  </div>
                  <div className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#556B2F]">Slow</span>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="1"
                        value={speed === "slow" ? 0 : speed === "medium" ? 1 : 2}
                        onChange={(event) => {
                          const value = parseInt(event.target.value, 10);
                          setSpeed(value === 0 ? "slow" : value === 1 ? "medium" : "fast");
                        }}
                        className="min-w-0 flex-1 cursor-pointer accent-[#7D8F3B]"
                      />
                      <span className="text-xs font-medium text-[#556B2F]">Fast</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Bellman-Ford Presets</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => applyBellmanPreset("positive")} disabled={!isGraphEditable} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-left text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">Positive weights</button>
                      <button onClick={() => applyBellmanPreset("negative")} disabled={!isGraphEditable} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-left text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">Negative weights</button>
                      <button onClick={() => applyBellmanPreset("cycle")} disabled={!isGraphEditable} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-left text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">Negative cycle</button>
                      <button onClick={() => applyBellmanPreset("mixed")} disabled={!isGraphEditable} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-left text-xs font-semibold text-[#556B2F] transition hover:bg-[#F1E8C7] disabled:opacity-60">Mixed graph</button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 xl:col-span-1">
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] px-3.5 py-2.5 text-xs text-[#4B5320]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full border border-[#7D8F3B] bg-[#FBF7E9]" />
                  Unvisited / Unsettled
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#D97706]" />
                  Currently Processing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#7D8F3B]" />
                  Successfully Relaxed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#4B5320]" />
                  Final Shortest-Path
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#DC2626]" />
                  Negative Cycle
                </span>
              </div>

              <div className="mt-3 flex justify-center overflow-x-auto rounded-2xl bg-[#F1E8C7] p-4">
                <svg
                  width={svgWidth}
                  height={svgHeight}
                  className="flex-shrink-0 cursor-grab active:cursor-grabbing"
                  onMouseDown={handleSvgMouseDown}
                  onMouseMove={handleSvgMouseMove}
                  onMouseUp={handleSvgMouseUp}
                  onMouseLeave={handleSvgMouseUp}
                  onClick={handleSvgClick}
                >
                  {edges.map((edge, index) => {
                    const fromNode = nodes.find((node) => node.id === edge.from);
                    const toNode = nodes.find((node) => node.id === edge.to);
                    if (!fromNode || !toNode) return null;
                    const geometry = getEdgeGeometry(
                      { x: (fromNode.x / 100) * svgWidth, y: (fromNode.y / 100) * svgHeight },
                      { x: (toNode.x / 100) * svgWidth, y: (toNode.y / 100) * svgHeight }
                    );
                    if (!geometry) return null;
                    const isActiveEdge = activeEdge?.from === edge.from && activeEdge.to === edge.to;
                    const isRelaxingEdge = relaxingEdge?.from === edge.from && relaxingEdge.to === edge.to;
                    const isCycleEdge = hasNegativeCycle && cycleEdges.some((cycleEdge) => cycleEdge.from === edge.from && cycleEdge.to === edge.to);
                    const isShortestPathEdge = algorithmState === "completed" && !hasNegativeCycle && shortestPathEdges.some((pathEdge) => pathEdge.from === edge.from && pathEdge.to === edge.to);
                    const activeWasUpdated = isActiveEdge && currentOperation.kind === "edge-check" && currentOperation.updated;
                    const strokeColor = isCycleEdge
                      ? "#DC2626"
                      : isActiveEdge
                        ? activeWasUpdated
                          ? "#556B2F"
                          : "#D97706"
                        : isRelaxingEdge
                          ? "#7D8F3B"
                          : isShortestPathEdge
                            ? "#4B5320"
                            : "#C7BA8C";
                    const strokeWidth = isActiveEdge || isCycleEdge || isShortestPathEdge ? "4" : "2.5";
                    const opacity = isActiveEdge || isRelaxingEdge || isCycleEdge || isShortestPathEdge ? 1 : isRunning ? 0.36 : 0.78;
                    const isNegativeWeight = edge.weight < 0;

                    return (
                      <g key={`edge-${index}`}>
                        <motion.path
                          d={geometry.path}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={strokeWidth}
                          strokeLinecap="round"
                          strokeDasharray={isShortestPathEdge ? "6 4" : undefined}
                          animate={{ opacity: isActiveEdge && !shouldReduceMotion ? [0.6, 1, 0.6] : opacity }}
                          transition={shouldReduceMotion ? { duration: 0 } : { repeat: isActiveEdge ? Infinity : 0, duration: 1.2 }}
                        />
                        <motion.polygon
                          points={geometry.arrowPoints}
                          fill={strokeColor}
                          stroke={strokeColor}
                          strokeLinejoin="round"
                          animate={{ opacity: (isActiveEdge || isCycleEdge) && !shouldReduceMotion ? [0.75, 1, 0.75] : opacity }}
                          transition={shouldReduceMotion ? { duration: 0 } : { repeat: isActiveEdge ? Infinity : 0, duration: 1.2 }}
                        />
                        <g transform={`translate(${geometry.label.x}, ${geometry.label.y - 8})`}>
                          <rect
                            x={isActiveEdge ? -34 : -14}
                            y={-10}
                            width={isActiveEdge ? 68 : 28}
                            height={18}
                            rx={6}
                            fill={isNegativeWeight ? "#FEF2F2" : "#FFFDF5"}
                            stroke={isActiveEdge ? strokeColor : isNegativeWeight ? "#FCA5A5" : "#D8CCA3"}
                            strokeWidth={isActiveEdge ? 1.5 : 1}
                          />
                          <text
                            x={0}
                            y={2}
                            textAnchor="middle"
                            className="pointer-events-none text-[11px] font-bold"
                            fill={isNegativeWeight ? "#B91C1C" : "#4B5320"}
                          >
                            {isActiveEdge && currentOperation.kind === "edge-check"
                              ? `${edge.weight} (${currentOperation.updated ? "Updated" : "Same"})`
                              : edge.weight}
                          </text>
                        </g>
                      </g>
                    );
                  })}

                  <AnimatePresence>
                    {nodes.map((node) => {
                      const x = (node.x / 100) * svgWidth;
                      const y = (node.y / 100) * svgHeight;
                      const isCurrent = currentNode === node.id;
                      const isUpdated = updatedNode === node.id;
                      const isSource = sourceNode === node.id;
                      const isCycleNode = hasNegativeCycle && negativeCycleNodeSet.has(node.id);
                      const isShortestPathNode = algorithmState === "completed" && !hasNegativeCycle && shortestPathNodeIds.has(node.id);
                      const distance = displayedDistances[node.id] ?? Infinity;

                      let fillColor: string = GRAPH_COLORS.node.default.fill;
                      let strokeColor: string = GRAPH_COLORS.node.default.stroke;
                      if (isCycleNode) {
                        fillColor = GRAPH_COLORS.node.current.fill;
                        strokeColor = GRAPH_COLORS.node.current.stroke;
                      } else if (isShortestPathNode) {
                        fillColor = GRAPH_COLORS.node.completed.fill;
                        strokeColor = GRAPH_COLORS.node.completed.stroke;
                      } else if (isSource) {
                        fillColor = GRAPH_COLORS.node.visited.fill;
                        strokeColor = GRAPH_COLORS.node.visited.stroke;
                      }
                      if (isCurrent) {
                        fillColor = GRAPH_COLORS.node.current.fill;
                        strokeColor = GRAPH_COLORS.node.current.stroke;
                      }
                      if (isUpdated) {
                        fillColor = GRAPH_COLORS.node.visited.fill;
                        strokeColor = GRAPH_COLORS.node.visited.stroke;
                      }

                      return (
                        <motion.g
                          key={`node-${node.id}`}
                          initial={{ scale: 0.85, opacity: 0 }}
                          animate={{
                            scale: isUpdated && !shouldReduceMotion ? [1, 1.12, 1] : 1,
                            opacity: 1,
                          }}
                          whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : isUpdated
                                ? { duration: 0.45, ease: "easeOut" }
                                : { type: "spring", stiffness: 260, damping: 20 }
                          }
                        >
                          <motion.circle
                            cx={x}
                            cy={y}
                            r={NODE_RADIUS}
                            initial={{ r: NODE_RADIUS }}
                            fill={fillColor}
                            stroke={strokeColor}
                            strokeWidth={isCurrent || isUpdated || isSource ? EDGE_STROKE_WIDTH_ACTIVE : EDGE_STROKE_WIDTH}
                            animate={{ r: isCurrent || isUpdated || isShortestPathNode || isCycleNode ? NODE_RADIUS + 4 : NODE_RADIUS }}
                            transition={{ duration: 0.3 }}
                          />
                          <text x={x} y={y - 2} textAnchor="middle" dominantBaseline="middle" className="pointer-events-none text-sm font-bold" fill={isShortestPathNode || isCycleNode ? "#F7F1DD" : "#4B5320"}>
                            {node.id}
                          </text>
                          <text x={x} y={y + 15} textAnchor="middle" className="pointer-events-none text-[10px] font-semibold" fill={isShortestPathNode || isCycleNode ? "#F7F1DD" : "#556B2F"}>
                            d:{distance === Infinity ? "∞" : distance}
                          </text>
                        </motion.g>
                      );
                    })}
                  </AnimatePresence>
                </svg>
              </div>

              {nodes.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 rounded-2xl border-2 border-dashed border-[#D8CCA3] bg-[#F1E8C7] p-8 text-center">
                  <p className="text-sm text-[#556B2F]">Add nodes or generate a random graph to begin.</p>
                </motion.div>
              )}

              {showWeightInput && edgeFrom !== null && edgeTo !== null && (
                <div className="mt-4 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Edge Weight</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <input
                      value={weightInput}
                      onChange={(event) => setWeightInput(event.target.value)}
                      placeholder="Enter weight, e.g. -3"
                      className="w-full max-w-xs rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-sm text-[#4B5320] outline-none focus:border-[#7D8F3B]"
                    />
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleAddEdge} className="rounded-xl bg-[#7D8F3B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#556B2F]">
                      Add Edge
                    </motion.button>
                  </div>
                  <p className="mt-2 text-xs text-[#556B2F]">Directed edge from {edgeFrom} to {edgeTo}. Negative weights are allowed.</p>
                </div>
              )}

              <div className="mt-4 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Selected Nodes</p>
                <p className="mt-2 text-sm font-mono text-[#4B5320]">
                  {edgeFrom ?? "-"} {edgeTo !== null && `-> ${edgeTo}`}
                </p>
                <p className="mt-2 text-xs text-[#556B2F]">First click selects the source. Second click selects the destination for a directed weighted edge.</p>
              </div>
            </div>
          </div>

          <div className={`space-y-4 ${isLocked ? "lg:sticky lg:top-4" : ""}`}>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-5 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-6">
              <h3 className="text-lg font-semibold text-[#4B5320]">Live Algorithm Panel</h3>
              <div className="mt-4 space-y-3.5">
                {/* 1. Current Phase & Step Controls */}
                <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">1. Current Phase</p>
                    <p className="text-xs font-semibold text-[#7D8F3B]">
                      Pass {iteration} / {Math.max(nodes.length - 1, 1)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#4B5320]">{statusMessage}</p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#D8CCA3]/80 pt-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#556B2F]">Timeline Playback</span>
                    <span className="text-xs font-semibold text-[#7D8F3B]">{timelineProgress}%</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handlePreviousStep} disabled={currentTimelineIndex === 0 || timelineSteps.length === 0} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-1.5 text-xs font-semibold text-[#556B2F] transition hover:bg-[#F7F1DD] disabled:opacity-60">
                      <ChevronRight className="mr-1 inline h-3.5 w-3.5 rotate-180" /> Previous
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={handleNextStep} disabled={currentTimelineIndex >= timelineSteps.length - 1 || timelineSteps.length === 0} className="rounded-xl border border-[#D8CCA3] bg-white px-3 py-1.5 text-xs font-semibold text-[#556B2F] transition hover:bg-[#F7F1DD] disabled:opacity-60">
                      Next <ChevronRight className="ml-1 inline h-3.5 w-3.5" />
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={toggleAutoplay} disabled={timelineSteps.length === 0} className="rounded-xl bg-[#7D8F3B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#556B2F] disabled:opacity-60">
                      {isAutoplay ? <Pause className="mr-1 inline h-3.5 w-3.5" /> : <Play className="mr-1 inline h-3.5 w-3.5" />}
                      Auto Play
                    </motion.button>
                  </div>
                </div>

                {/* 2. Current Operation / Dynamic Explanation */}
                <div className="rounded-2xl border border-[#AAB76A] bg-white p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">2. Current Operation</p>
                  {currentOperation.kind === "idle" && (
                    <p className="mt-1.5 text-sm text-[#4B5320]">{currentOperation.summary}</p>
                  )}
                  {currentOperation.kind === "init" && (
                    <div className="mt-1.5 space-y-1 text-xs text-[#4B5320]">
                      <p className="text-sm font-semibold">Initializing {currentOperation.vertexCount} vertices</p>
                      <p>Source node <span className="font-mono font-semibold">{currentOperation.sourceNode}</span> is set to <span className="font-mono font-semibold">0</span>. All other vertices start at <span className="font-mono font-semibold">∞</span>.</p>
                    </div>
                  )}
                  {currentOperation.kind === "pass-start" && (
                    <div className="mt-1.5 space-y-1 text-xs text-[#4B5320]">
                      <p className="text-sm font-semibold">Starting pass {currentOperation.pass} of {currentOperation.totalPasses}</p>
                      <p>Examining all {currentOperation.edgeCount} directed edges to see if any shortest-path estimate can be improved.</p>
                    </div>
                  )}
                  {currentOperation.kind === "edge-check" && (
                    <div className="mt-1.5 space-y-1.5 text-xs text-[#4B5320]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">
                          Checking edge {currentOperation.from} → {currentOperation.to}
                        </p>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${currentOperation.updated ? "bg-[#EEF0D9] text-[#4B5320]" : "bg-[#F1E8C7] text-[#556B2F]"}`}>
                          {currentOperation.updated ? "Updated" : "Unchanged"}
                        </span>
                      </div>
                      <ul className="space-y-1 text-[#556B2F]">
                        <li>• Current distance to node {currentOperation.from}: <span className="font-mono font-semibold text-[#4B5320]">{formatDistanceValue(currentOperation.fromDistance)}</span></li>
                        <li>• Edge weight: <span className="font-mono font-semibold text-[#4B5320]">{currentOperation.weight}</span></li>
                        {currentOperation.fromDistance === Infinity ? (
                          <li>• Node {currentOperation.from} is unreachable (<span className="font-mono">∞</span>), so distance to node {currentOperation.to} (<span className="font-mono font-semibold text-[#4B5320]">{formatDistanceValue(currentOperation.existingDistance)}</span>) stays unchanged.</li>
                        ) : (
                          <>
                            <li>• New candidate distance: <span className="font-mono font-semibold text-[#4B5320]">{currentOperation.fromDistance} + ({currentOperation.weight}) = {currentOperation.candidateDistance}</span></li>
                            <li>• Existing distance to node {currentOperation.to}: <span className="font-mono font-semibold text-[#4B5320]">{formatDistanceValue(currentOperation.existingDistance)}</span></li>
                            <li className="font-semibold text-[#4B5320]">
                              {currentOperation.updated
                                ? `• Since ${currentOperation.candidateDistance} < ${formatDistanceValue(currentOperation.existingDistance)}, update distance to node ${currentOperation.to} to ${currentOperation.candidateDistance}.`
                                : `• Since ${currentOperation.candidateDistance} >= ${formatDistanceValue(currentOperation.existingDistance)}, keep existing distance ${formatDistanceValue(currentOperation.existingDistance)}.`}
                            </li>
                          </>
                        )}
                      </ul>
                    </div>
                  )}
                  {currentOperation.kind === "pass-complete" && (
                    <div className="mt-1.5 space-y-1 text-xs text-[#4B5320]">
                      <p className="text-sm font-semibold">Completed pass {currentOperation.pass} of {currentOperation.totalPasses}</p>
                      <p>
                        {currentOperation.updatedInPass > 0
                          ? `${currentOperation.updatedInPass} distance update${currentOperation.updatedInPass === 1 ? "" : "s"} occurred in this pass.`
                          : "No distances changed during this pass."}
                      </p>
                    </div>
                  )}
                  {currentOperation.kind === "cycle-check" && (
                    <div className="mt-1.5 space-y-1 text-xs text-[#4B5320]">
                      <p className="text-sm font-semibold">Negative-Cycle Detection Pass</p>
                      <p>Checking all {currentOperation.edgeCount} edges one more time: if any edge can still be relaxed after V − 1 passes, a reachable negative-weight cycle exists.</p>
                    </div>
                  )}
                  {currentOperation.kind === "cycle-found" && (
                    <div className="mt-1.5 space-y-1 text-xs text-red-700">
                      <p className="text-sm font-semibold">Negative Cycle Detected on {currentOperation.from} → {currentOperation.to}</p>
                      <p>Candidate {currentOperation.fromDistance} + ({currentOperation.weight}) = {currentOperation.candidateDistance} &lt; {formatDistanceValue(currentOperation.existingDistance)} even after V − 1 passes.</p>
                    </div>
                  )}
                  {currentOperation.kind === "complete" && (
                    <div className="mt-1.5 space-y-1 text-xs text-[#4B5320]">
                      <p className="text-sm font-semibold">Shortest Paths Settled</p>
                      <p>{currentOperation.reachableCount} of {currentOperation.vertexCount} vertices are reachable from source {currentOperation.sourceNode}. No reachable negative-weight cycles were found.</p>
                    </div>
                  )}
                </div>

                {/* 3. Pseudocode */}
                <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-3.5">
                  <button
                    type="button"
                    onClick={() => setShowPseudocode((prev) => !prev)}
                    aria-expanded={showPseudocode}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">3. Pseudocode</span>
                    <ChevronDown className={`h-4 w-4 text-[#556B2F] transition-transform ${showPseudocode ? "rotate-180" : ""}`} />
                  </button>
                  {showPseudocode && (
                    <div className="mt-2.5 space-y-1 font-mono text-xs">
                      {BELLMAN_FORD_PSEUDOCODE.map((line, index) => {
                        const isActive = activePseudocodeLine === index;
                        return (
                          <div
                            key={`pseudocode-${index}`}
                            className={`rounded-lg px-2.5 py-1 transition-colors ${
                              isActive
                                ? "bg-[#7D8F3B] font-semibold text-white"
                                : "text-[#4B5320]"
                            }`}
                          >
                            {line}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 4. Progress Counters */}
                <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">4. Progress Counters</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-[#556B2F]">Edge Relaxation Attempts</span>
                        <span
                          title="Counts how many edge relaxation checks have been performed. A relaxation attempt does not necessarily mean a distance was updated."
                          className="inline-flex cursor-help text-[#7D8F3B]"
                          aria-label="Counts how many edge relaxation checks have been performed. A relaxation attempt does not necessarily mean a distance was updated."
                        >
                          <Info className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <p className="mt-1 text-base font-bold text-[#4B5320]">{relaxationCounter}</p>
                    </div>
                    <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                      <span className="font-semibold text-[#556B2F]">Successful Distance Updates</span>
                      <p className="mt-1 text-base font-bold text-[#4B5320]">{successfulUpdates}</p>
                    </div>
                    <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                      <span className="font-semibold text-[#556B2F]">Current Pass</span>
                      <p className="mt-1 text-base font-bold text-[#4B5320]">{iteration} / {Math.max(nodes.length - 1, 1)}</p>
                    </div>
                    <div className="rounded-xl border border-[#D8CCA3] bg-white p-2.5">
                      <span className="font-semibold text-[#556B2F]">Current Node</span>
                      <p className="mt-1 text-base font-bold text-[#4B5320]">{currentNode ?? "None"}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#556B2F]">
                    Counts how many edge relaxation checks have been performed. A relaxation attempt does not necessarily mean a distance was updated.
                  </p>
                </div>

                {/* 5. Distance Table */}
                <div className="rounded-2xl border border-[#AAB76A] bg-[#F1E8C7] p-3.5">
                  <button
                    type="button"
                    onClick={() => setShowDistances((prev) => !prev)}
                    aria-expanded={showDistances}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">5. Distance Table</span>
                    <ChevronDown className={`h-4 w-4 text-[#556B2F] transition-transform ${showDistances ? "rotate-180" : ""}`} />
                  </button>
                  {showDistances && (
                    <div className="mt-2.5 space-y-1">
                      {nodeIds.length ? (
                        nodeIds.map((id) => (
                          <div key={`distance-${id}`} className={`flex items-center justify-between rounded-lg px-2 py-1 text-sm ${updatedNode === id ? "bg-[#EEF0D9] font-semibold" : ""}`}>
                            <span className="font-semibold text-[#4B5320]">
                              Node {id}{sourceNode === id ? " (Source)" : ""}
                            </span>
                            <span className="font-mono font-semibold text-[#556B2F]">{formatDistanceValue(displayedDistances[id])}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-[#556B2F]">Distances appear here.</p>
                      )}
                    </div>
                  )}
                </div>

                {/* 6. How Bellman-Ford Works */}
                <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-3.5">
                  <button
                    type="button"
                    onClick={() => setShowAlgorithmGuide((prev) => !prev)}
                    aria-expanded={showAlgorithmGuide}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">How Bellman-Ford Works</span>
                    <ChevronDown className={`h-4 w-4 text-[#556B2F] transition-transform ${showAlgorithmGuide ? "rotate-180" : ""}`} />
                  </button>
                  {showAlgorithmGuide && (
                    <ul className="mt-2.5 space-y-1.5 text-xs text-[#4B5320]">
                      <li>• Finds shortest paths from a single source vertex to all other vertices.</li>
                      <li>• Repeatedly examines every directed edge in the graph.</li>
                      <li>• Supports negative edge weights (unlike Dijkstra&apos;s algorithm).</li>
                      <li>• Detects reachable negative-weight cycles.</li>
                      <li>• Performs up to V − 1 relaxation passes, followed by 1 negative-cycle detection pass.</li>
                    </ul>
                  )}
                </div>

                {completionMessage && (
                  <div className={`rounded-2xl border p-3 text-sm font-semibold ${hasNegativeCycle ? "border-red-300 bg-red-50 text-red-700" : "border-[#AAB76A] bg-[#F1E8C7] text-[#4B5320]"}`}>
                    {completionMessage}
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex h-full flex-col rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <div className="mb-4 flex items-center gap-2">
              <Download className="h-5 w-5 text-[#7D8F3B]" />
              <h3 className="text-lg font-semibold text-[#4B5320]">Export</h3>
            </div>
            <div className="space-y-3 text-sm text-[#556B2F]">
              <p>Download the computed distance table as a text file.</p>
              <motion.button whileTap={{ scale: 0.98 }} onClick={handleDownloadOrder} disabled={nodes.length === 0} className="inline-flex items-center rounded-xl bg-[#7D8F3B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#556B2F] disabled:opacity-60">
                Export Distances
              </motion.button>
            </div>
          </motion.div>
        </div>

        <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-[#4B5320]">Timeline</h3>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">{steps.length} steps</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {steps.map((step, index) => {
              const active = index === steps.length - 1;
              return (
                <div key={`${step.timestamp}-${index}`} className={`rounded-full border px-3 py-1 text-xs font-semibold ${active ? "border-[#7D8F3B] bg-[#7D8F3B] text-white" : "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"}`}>
                  {index + 1}. {step.type ?? "step"}
                </div>
              );
            })}
          </div>
        </div>

        <BeginnerGuidePanel guide={GRAPH_BEGINNER_GUIDES["bellman-ford"]} />
      </div>
    </main>
  );
}
