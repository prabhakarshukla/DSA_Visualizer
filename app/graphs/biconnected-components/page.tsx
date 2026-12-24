"use client";

import Link from "next/link";
import { Play, RefreshCcw, RotateCcw, Zap, Circle } from "lucide-react";
import { useCallback, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { GRAPH_BEGINNER_GUIDES } from "@/lib/learning/graphs";

const MAX_NODES = 12;

type GraphNode = {
  id: number;
  x: number;
  y: number;
  label?: string;
};

type GraphEdge = {
  id: number;
  from: number;
  to: number;
};

type AlgorithmState = "idle" | "running" | "paused" | "completed" | "rejected";

type BCCStep = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  currentVertex: number | null;
  neighborVertex: number | null;
  activeEdge: { from: number; to: number } | null;
  discovery: Record<number, number>;
  low: Record<number, number>;
  parent: Record<number, number | null>;
  edgeStack: Array<{ from: number; to: number }>;
  visited: Set<number>;
  bccs: Array<Array<{ from: number; to: number }>>;
  articulationPoints: Set<number>;
  componentIndex: number | null;
  phase: "dfs" | "tree-edge" | "back-edge" | "component-found" | "complete";
  explanation: string;
  pseudocodeLine: string | null;
  result: "running" | "completed" | null;
  timestamp: number;
};

const pseudocode: string[] = [
  "function tarjanBCC(graph, startVertex):",
  "    time = 0",
  "    discovery = {}",
  "    low = {}",
  "    parent = {}",
  "    edgeStack = []",
  "    bccs = []",
  "    articulationPoints = set()",
  "    for each vertex v in graph:",
  "        if v not visited:",
  "            dfs(v)",
  "    return bccs, articulationPoints",
  "",
  "function dfs(u):",
  "    visited.add(u)",
  "    discovery[u] = low[u] = time++",
  "    children = 0",
  "    for each neighbor v of u:",
  "        if v not visited:",
  "            parent[v] = u",
  "            children += 1",
  "            push edge (u,v) onto edgeStack",
  "            dfs(v)",
  "            low[u] = min(low[u], low[v])",
  "            if low[v] >= discovery[u]:",
  "                u is articulation point (unless root with one child)",
  "                pop edges from stack until (u,v) -> forms one BCC",
  "        else if v != parent[u] and discovery[v] < discovery[u]:",
  "            low[u] = min(low[u], discovery[v])",
  "            push edge (u,v) onto edgeStack",
  "    if u is root and children > 1:",
  "        u is articulation point",
];

const pseudocodeLineByStep: Record<number, string> = {
  0: "function tarjanBCC(graph, startVertex):",
  1: "    time = 0",
  2: "    discovery = {}",
  3: "    low = {}",
  4: "    parent = {}",
  5: "    edgeStack = []",
  6: "    bccs = []",
  7: "    articulationPoints = set()",
  8: "    for each vertex v in graph:",
  9: "        if v not visited:",
  10: "            dfs(v)",
  11: "    return bccs, articulationPoints",
  12: "",
  13: "function dfs(u):",
  14: "    visited.add(u)",
  15: "    discovery[u] = low[u] = time++",
  16: "    children = 0",
  17: "    for each neighbor v of u:",
  18: "        if v not visited:",
  19: "            parent[v] = u",
  20: "            children += 1",
  21: "            push edge (u,v) onto edgeStack",
  22: "            dfs(v)",
  23: "            low[u] = min(low[u], low[v])",
  24: "            if low[v] >= discovery[u]:",
  25: "                u is articulation point (unless root with one child)",
  26: "                pop edges from stack until (u,v) -> forms one BCC",
  27: "        else if v != parent[u] and discovery[v] < discovery[u]:",
  28: "            low[u] = min(low[u], discovery[v])",
  29: "            push edge (u,v) onto edgeStack",
  30: "    if u is root and children > 1:",
  31: "        u is articulation point",
};

// Build adjacency list from undirected edges
function buildAdjacency(nodes: GraphNode[], edges: GraphEdge[]): Record<number, number[]> {
  const adj: Record<number, number[]> = {};
  for (const node of nodes) adj[node.id] = [];
  for (const edge of edges) {
    adj[edge.from].push(edge.to);
    adj[edge.to].push(edge.from);
  }
  return adj;
}

function generateSteps(nodes: GraphNode[], edges: GraphEdge[]): BCCStep[] {
  const steps: BCCStep[] = [];
  let stepIndex = 0;

  const nodeIds = nodes.map((node) => node.id).sort((a, b) => a - b);
  const adj = buildAdjacency(nodes, edges);

  // Sort neighbors for deterministic traversal
  for (const id of nodeIds) {
    adj[id].sort((a, b) => a - b);
  }

  const discovery: Record<number, number> = {};
  const low: Record<number, number> = {};
  const parent: Record<number, number | null> = {};
  const edgeStack: Array<{ from: number; to: number }> = [];
  const bccs: Array<Array<{ from: number; to: number }>> = [];
  const articulationPoints: Set<number> = new Set();
  const visited: Set<number> = new Set();
  let time = 0;

  const addStep = ({
    currentVertex,
    neighborVertex,
    activeEdge,
    phase,
    explanation,
    pseudocodeLine,
    result,
    discovery: stepDiscovery,
    low: stepLow,
    parent: stepParent,
    edgeStack: stepEdgeStack,
    visited: stepVisited,
    bccs: stepBccs,
    articulationPoints: stepArticulationPoints,
    componentIndex,
  }: {
    currentVertex: number | null;
    neighborVertex: number | null;
    activeEdge: { from: number; to: number } | null;
    phase: BCCStep["phase"];
    explanation: string;
    pseudocodeLine: string | null;
    result: BCCStep["result"];
    discovery: Record<number, number>;
    low: Record<number, number>;
    parent: Record<number, number | null>;
    edgeStack: Array<{ from: number; to: number }>;
    visited: Set<number>;
    bccs: Array<Array<{ from: number; to: number }>>;
    articulationPoints: Set<number>;
    componentIndex: number | null;
  }) => {
    steps.push({
      nodes,
      edges,
      currentVertex,
      neighborVertex,
      activeEdge,
      discovery: { ...stepDiscovery },
      low: { ...stepLow },
      parent: { ...stepParent },
      edgeStack: [...stepEdgeStack],
      visited: new Set(stepVisited),
      bccs: stepBccs.map((component) => [...component]),
      articulationPoints: new Set(stepArticulationPoints),
      componentIndex,
      phase,
      explanation,
      pseudocodeLine,
      result,
      timestamp: stepIndex,
    });
    stepIndex += 1;
  };

  // Initial state
  addStep({
    currentVertex: null,
    neighborVertex: null,
    activeEdge: null,
    phase: "dfs",
    explanation: `Starting Tarjan's BCC algorithm on ${nodes.length} vertex(es), ${edges.length} edge(s).`,
    pseudocodeLine: pseudocodeLineByStep[0],
    result: "running",
    discovery,
    low,
    parent,
    edgeStack,
    visited,
    bccs,
    articulationPoints,
    componentIndex: null,
  });

  // DFS from each unvisited vertex (handles disconnected graphs)
  for (const startVertex of nodeIds) {
    if (visited.has(startVertex)) continue;

    const dfsRootChildCount = { count: 0 };

    // Recursive DFS implemented iteratively via explicit stack to control step generation
    const callStack: Array<{
      u: number;
      neighborIndex: number;
      children: number;
      returning: boolean;
    }> = [{ u: startVertex, neighborIndex: 0, children: 0, returning: false }];

    while (callStack.length > 0) {
      const frame = callStack[callStack.length - 1];
      const u = frame.u;

      if (!frame.returning) {
        // First time visiting u
        if (!visited.has(u)) {
          visited.add(u);
          discovery[u] = time;
          low[u] = time;
          time += 1;
          parent[u] = frame.u === startVertex ? null : parent[u] ?? null;

          addStep({
            currentVertex: u,
            neighborVertex: null,
            activeEdge: null,
            phase: "dfs",
            explanation: `Discover vertex ${u}. discovery[${u}]=${discovery[u]}, low[${u}]=${low[u]}.`,
            pseudocodeLine: pseudocodeLineByStep[15],
            result: "running",
            discovery,
            low,
            parent,
            edgeStack,
            visited,
            bccs,
            articulationPoints,
            componentIndex: null,
          });
        }
      }

      // Find next unvisited neighbor
      let foundChild = false;
      while (frame.neighborIndex < adj[u].length) {
        const v = adj[u][frame.neighborIndex];
        frame.neighborIndex += 1;

        if (v === parent[u]) {
          // Skip direct parent edge for undirected graph
          continue;
        }

        if (!visited.has(v)) {
          // Tree edge (u, v)
          parent[v] = u;
          dfsRootChildCount.count += 1;
          edgeStack.push({ from: u, to: v });

          addStep({
            currentVertex: u,
            neighborVertex: v,
            activeEdge: { from: u, to: v },
            phase: "tree-edge",
            explanation: `Tree edge (${u},${v}). Push edge onto stack. parent[${v}]=${u}.`,
            pseudocodeLine: pseudocodeLineByStep[21],
            result: "running",
            discovery,
            low,
            parent,
            edgeStack,
            visited,
            bccs,
            articulationPoints,
            componentIndex: null,
          });

          // Push child frame to process v recursively
          callStack.push({ u: v, neighborIndex: 0, children: 0, returning: false });
          foundChild = true;
          break;
        } else if (discovery[v] < discovery[u]) {
          // Back edge to ancestor (u is descendant, v is ancestor)
          low[u] = Math.min(low[u], discovery[v]);
          edgeStack.push({ from: u, to: v });

          addStep({
            currentVertex: u,
            neighborVertex: v,
            activeEdge: { from: u, to: v },
            phase: "back-edge",
            explanation: `Back edge (${u},${v}) to ancestor. low[${u}]=min(${low[u]}, discovery[${v}]=${discovery[v]})=${low[u]}. Push edge onto stack.`,
            pseudocodeLine: pseudocodeLineByStep[28],
            result: "running",
            discovery,
            low,
            parent,
            edgeStack,
            visited,
            bccs,
            articulationPoints,
            componentIndex: null,
          });

          foundChild = true;
          break;
        }
        // Else: v already visited and discovery[v] >= discovery[u] (cross/down edge in undirected) — skip
      }

      if (foundChild) continue;

      // All neighbors processed — pop frame and update parent's low
      callStack.pop();

      if (callStack.length > 0) {
        const parentFrame = callStack[callStack.length - 1];
        const p = parentFrame.u;
        // u is the child, p is the parent
        low[p] = Math.min(low[p], low[u]);

        addStep({
          currentVertex: p,
          neighborVertex: u,
          activeEdge: null,
          phase: "dfs",
          explanation: `Return from ${u} to ${p}. low[${p}]=min(${low[p]}, low[${u}]=${low[u]})=${low[p]}.`,
          pseudocodeLine: pseudocodeLineByStep[23],
          result: "running",
          discovery,
          low,
          parent,
          edgeStack,
          visited,
          bccs,
          articulationPoints,
          componentIndex: null,
        });

        // Check articulation point condition: low[u] >= discovery[p]
        if (low[u] >= discovery[p]) {
          // p is an articulation point (unless root with only one child)
          const isRoot = parent[p] === null;
          if (!isRoot || dfsRootChildCount.count > 1) {
            articulationPoints.add(p);
          }

          // Pop edges from stack until (p, u) to form one BCC
          const component: Array<{ from: number; to: number }> = [];
          while (edgeStack.length > 0) {
            const topEdge = edgeStack[edgeStack.length - 1];
            edgeStack.pop();
            component.push(topEdge);
            if (topEdge.from === p && topEdge.to === u) break;
            if (topEdge.from === u && topEdge.to === p) break;
          }
          bccs.push(component);

          addStep({
            currentVertex: p,
            neighborVertex: u,
            activeEdge: null,
            phase: "component-found",
            explanation: `low[${u}]=${low[u]} >= discovery[${p}]=${discovery[p]}. ${isRoot ? "Root with multiple children" : "Non-root vertex"}. Pop edges through (${p},${u}) -> BCC #${bccs.length}.`,
            pseudocodeLine: pseudocodeLineByStep[26],
            result: "running",
            discovery,
            low,
            parent,
            edgeStack,
            visited,
            bccs,
            articulationPoints,
            componentIndex: bccs.length - 1,
          });
        }
      } else {
        // Root of this DFS tree finished
        const root = startVertex;
        if (dfsRootChildCount.count > 1) {
          articulationPoints.add(root);
        }
      }
    }
  }

  // Handle isolated vertices (no edges) — each is its own trivial BCC
  for (const nodeId of nodeIds) {
    if (adj[nodeId].length === 0 && !articulationPoints.has(nodeId)) {
      // Isolated vertex: BCC with no edges
      bccs.push([]);
    }
  }

  // Final state
  addStep({
    currentVertex: null,
    neighborVertex: null,
    activeEdge: null,
    phase: "complete",
    explanation:
      bccs.length === 0
        ? "Search complete. No biconnected components found."
        : `Search complete. Found ${bccs.length} biconnected component(s). Articulation points: [${[...articulationPoints].sort((a, b) => a - b).join(", ")}].`,
    pseudocodeLine: pseudocodeLineByStep[31],
    result: "completed",
    discovery,
    low,
    parent,
    edgeStack,
    visited,
    bccs,
    articulationPoints,
    componentIndex: null,
  });

  return steps;
}

const defaultNodes: GraphNode[] = [
  { id: 1, x: 150, y: 100 },
  { id: 2, x: 300, y: 60 },
  { id: 3, x: 450, y: 100 },
  { id: 4, x: 400, y: 220 },
  { id: 5, x: 250, y: 200 },
  { id: 6, x: 100, y: 220 },
  { id: 7, x: 550, y: 220 },
];

const defaultEdges: GraphEdge[] = [
  { id: 1, from: 1, to: 2 },
  { id: 2, from: 2, to: 3 },
  { id: 3, from: 3, to: 4 },
  { id: 4, from: 4, to: 5 },
  { id: 5, from: 5, to: 2 },  // cycle 2-3-4-5-2 (BCC)
  { id: 6, from: 5, to: 6 },  // bridge edge
  { id: 7, from: 6, to: 1 },  // cycle 1-2-5-6-1 (BCC)
  { id: 8, from: 4, to: 7 },  // bridge edge to vertex 7
];

export default function BCCPage() {
  const [nodes, setNodes] = useState<GraphNode[]>(defaultNodes);
  const [edges, setEdges] = useState<GraphEdge[]>(defaultEdges);
  const [nextNodeId, setNextNodeId] = useState(defaultNodes.length + 1);
  const [nextEdgeId, setNextEdgeId] = useState(defaultEdges.length + 1);
  const [algorithmState, setAlgorithmState] = useState<AlgorithmState>("idle");
  const [speed, setSpeed] = useState<"slow" | "medium" | "fast">("medium");
  const [steps, setSteps] = useState<BCCStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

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
  }, []);

  const handleRun = useCallback(async () => {
    if (nodes.length === 0) {
      setAlgorithmState("rejected");
      return;
    }

    const runId = ++runIdRef.current;
    cancelRef.current = false;
    pauseRef.current = false;
    setAlgorithmState("running");

    const generatedSteps = generateSteps(nodes, edges);
    setSteps(generatedSteps);
    setCurrentStepIndex(0);

    for (let i = 0; i < generatedSteps.length; i += 1) {
      if (cancelRef.current || runIdRef.current !== runId) return;

      while (pauseRef.current) {
        await speedSleep(100);
        if (cancelRef.current || runIdRef.current !== runId) return;
      }

      setCurrentStepIndex(i);

      if (generatedSteps[i].result === "completed") {
        setAlgorithmState("completed");
        return;
      }

      await speedSleep(700 * getSpeedMultiplier(speed));
      if (cancelRef.current || runIdRef.current !== runId) return;
    }

    setAlgorithmState("idle");
  }, [nodes, edges, speed]);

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
    if (steps[nextIndex].result === "completed") {
      setAlgorithmState("completed");
    } else {
      setAlgorithmState("idle");
    }
  }, [steps, currentStepIndex, algorithmState]);

  const handleStepBack = useCallback(() => {
    if (steps.length === 0) return;
    if (algorithmState === "running") return;
    const nextIndex = Math.max(currentStepIndex - 1, 0);
    setCurrentStepIndex(nextIndex);
    setAlgorithmState("idle");
  }, [steps, currentStepIndex, algorithmState]);

  const handleReset = useCallback(() => {
    resetVisualizer();
  }, [resetVisualizer]);

  const handleAddNode = useCallback(() => {
    if (isLocked) return;
    if (nodes.length >= MAX_NODES) return;
    const id = nextNodeId;
    setNodes((prev) => [...prev, { id, x: 100 + (id % 5) * 80, y: 100 + Math.floor(id / 5) * 80 }]);
    setNextNodeId(id + 1);
  }, [isLocked, nodes.length, nextNodeId]);

  const handleConnectNodes = useCallback(() => {
    if (isLocked) return;
    // Simple default edge between first two nodes if they exist
    if (nodes.length < 2) return;
    const from = nodes[0].id;
    const to = nodes[1].id;
    const alreadyExists = edges.some(
      (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from)
    );
    if (alreadyExists) return;
    setEdges((prev) => [...prev, { id: nextEdgeId, from, to }]);
    setNextEdgeId(nextEdgeId + 1);
  }, [isLocked, nodes.length, edges, nextEdgeId]);

  const handleClearGraph = useCallback(() => {
    if (isLocked) return;
    setNodes([]);
    setEdges([]);
    resetVisualizer();
    setNextNodeId(1);
    setNextEdgeId(1);
  }, [isLocked, resetVisualizer]);

  const handleLoadDefault = useCallback(() => {
    if (isLocked) return;
    setNodes(defaultNodes);
    setEdges(defaultEdges);
    resetVisualizer();
    setNextNodeId(defaultNodes.length + 1);
    setNextEdgeId(defaultEdges.length + 1);
  }, [isLocked, resetVisualizer]);

  // Derived display data from current step
  const bccs = currentStep?.bccs ?? [];
  const articulationPoints = currentStep?.articulationPoints ?? new Set<number>();
  const discovery = currentStep?.discovery ?? {};
  const low = currentStep?.low ?? {};
  const edgeStack = currentStep?.edgeStack ?? [];
  const activeEdge = currentStep?.activeEdge;
  const componentIndex = currentStep?.componentIndex;
  const activeComponentEdges = componentIndex !== null && componentIndex < bccs.length ? bccs[componentIndex] : [];

  const nodeSet = new Set(nodes.map((n) => n.id));
  const isArticulation = (id: number) => articulationPoints.has(id);

  const isTreeEdge = (edge: GraphEdge) => {
    if (!currentStep) return false;
    return currentStep.bccs.some((comp) =>
      comp.some((e) => (e.from === edge.from && e.to === edge.to) || (e.from === edge.to && e.to === edge.from))
    );
  };

  const isBackEdge = (edge: GraphEdge) => {
    return edgeStack.some(
      (e) => (e.from === edge.from && e.to === edge.to) || (e.from === edge.to && e.to === edge.from)
    );
  };

  const isActiveStackEdge = (edge: GraphEdge) => {
    if (!activeEdge) return false;
    return (
      (activeEdge.from === edge.from && activeEdge.to === edge.to) ||
      (activeEdge.from === edge.to && activeEdge.to === edge.from)
    );
  };

  const isComponentEdge = (edge: GraphEdge) => {
    if (componentIndex === null) return false;
    return activeComponentEdges.some(
      (e) => (e.from === edge.from && e.to === edge.to) || (e.from === edge.to && e.to === edge.from)
    );
  };

  const edgeStateColor = (edge: GraphEdge): string => {
    if (isComponentEdge(edge)) return "#4B5320"; // dark olive — completed BCC edge
    if (isActiveStackEdge(edge)) return "#556B2F"; // active edge being processed
    if (isBackEdge(edge)) return "#7D8F3B"; // edge on stack
    if (isRunning) return "#D8CCA3"; // dimmed during run
    return "#B9C6A0";
  };

  const nodeStateColor = (id: number): string => {
    if (isArticulation(id)) return "#DC2626"; // red — articulation point
    if (currentStep?.currentVertex === id) return "#556B2F"; // current DFS vertex
    if (currentStep?.neighborVertex === id) return "#7D8F3B"; // neighbor
    return "#4B5320";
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
              <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">
                Biconnected Components (Tarjan)
              </h1>
              <p className="mt-3 max-w-3xl text-[#556B2F]">
                Tarjan&apos;s DFS-based algorithm finds vertex-biconnected components (BCCs) using
                discovery times, low-link values, and an edge stack. Articulation points are
                vertices whose removal disconnects the graph.
              </p>
            </div>
            <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-3 text-right shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7D8F3B]">Status</p>
              <p className="text-sm font-semibold text-[#4B5320]">
                {algorithmState === "running" ? "Running DFS" : algorithmState === "paused" ? "Paused" : algorithmState === "completed" ? "Completed" : "Ready"}
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Graph visualization */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#4B5320]">Graph Visualization</h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#556B2F]">
                  <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 font-semibold">
                    {nodes.length} vertices
                  </span>
                  <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 font-semibold">
                    {edges.length} edges
                  </span>
                  <span className="rounded-full border border-[#AAB76A] bg-[#F1E8C7] px-3 py-1 font-semibold">
                    {bccs.length} BCCs
                  </span>
                </div>
              </div>

              <div className="mt-4 flex justify-center overflow-x-auto rounded-2xl bg-[#F1E8C7] p-4">
                <svg
                  width={700}
                  height={460}
                  className="flex-shrink-0 cursor-grab active:cursor-grabbing"
                  onMouseDown={() => {}}
                  onMouseMove={() => {}}
                  onMouseUp={() => {}}
                  onMouseLeave={() => {}}
                  onClick={() => {}}
                >
                  {/* Edges */}
                  {edges.map((edge) => {
                    const fromNode = nodes.find((node) => node.id === edge.from);
                    const toNode = nodes.find((node) => node.id === edge.to);
                    if (!fromNode || !toNode) return null;

                    const dx = toNode.x - fromNode.x;
                    const dy = toNode.y - fromNode.y;
                    const distance = Math.hypot(dx, dy);
                    if (distance <= 40) return null;

                    const unit = { x: dx / distance, y: dy / distance };
                    const start = { x: fromNode.x + unit.x * 20, y: fromNode.y + unit.y * 20 };
                    const end = { x: toNode.x - unit.x * 20, y: toNode.y - unit.y * 20 };

                    const arrowLength = 8;
                    const arrowWidth = 6;
                    const arrowBaseX = end.x - unit.x * arrowLength;
                    const arrowBaseY = end.y - unit.y * arrowLength;
                    const arrowPoints = `${end.x},${end.y} ${arrowBaseX - unit.y * arrowWidth},${arrowBaseY + unit.x * arrowWidth} ${arrowBaseX + unit.y * arrowWidth},${arrowBaseY - unit.x * arrowWidth}`;

                    const strokeColor = edgeStateColor(edge);
                    const strokeWidth = isComponentEdge(edge) || isActiveStackEdge(edge) ? "4" : "2.5";

                    return (
                      <g key={`edge-${edge.id}`}>
                        <path
                          d={`M ${start.x} ${start.y} L ${end.x} ${end.y}`}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={strokeWidth}
                          strokeLinecap="round"
                        />
                        <polygon
                          points={arrowPoints}
                          fill={strokeColor}
                          stroke={strokeColor}
                          strokeLinejoin="round"
                        />
                        <text
                          x={(start.x + end.x) / 2}
                          y={(start.y + end.y) / 2 - 6}
                          textAnchor="middle"
                          className="pointer-events-none text-[11px] font-bold"
                          fill="#4B5320"
                        >
                          {edge.id}
                        </text>
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {nodes.map((node) => {
                    const color = nodeStateColor(node.id);
                    const r = 18;
                    return (
                      <g key={`node-${node.id}`} style={{ cursor: "pointer" }}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={r}
                          fill={color}
                          stroke="#ffffff"
                          strokeWidth={2}
                        />
                        <text
                          x={node.x}
                          y={node.y + 4}
                          textAnchor="middle"
                          className="pointer-events-none text-[11px] font-bold"
                          fill="#ffffff"
                        >
                          {node.id}
                        </text>
                        {discovery[node.id] !== undefined && (
                          <text
                            x={node.x + r + 4}
                            y={node.y - r - 4}
                            className="text-[10px] font-semibold"
                            fill="#556B2F"
                          >
                            d:{discovery[node.id]}
                          </text>
                        )}
                        {low[node.id] !== undefined && (
                          <text
                            x={node.x + r + 4}
                            y={node.y - r + 8}
                            className="text-[10px] font-semibold"
                            fill="#7D8F3B"
                          >
                            low:{low[node.id]}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Legend */}
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#556B2F]">
                <div className="flex items-center gap-1">
                  <svg width={12} height={12} viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
                    <circle cx={6} cy={6} r={4} fill="#DC2626" />
                  </svg>{" "}
                  <span>Articulation point</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg width={12} height={12} viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
                    <rect x={2} y={2} width={8} height={8} fill="#4B5320" stroke="#4B5320" strokeWidth={2} />
                  </svg>{" "}
                  <span>Completed BCC edge</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg width={10} height={10} viewBox="0 0 10 10" className="shrink-0" aria-hidden="true">
                    <path d="M 2 2 L 8 8 M 8 2 L 2 8" stroke="#556B2F" strokeWidth={2} />
                  </svg>{" "}
                  <span>Active edge</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg width={12} height={12} viewBox="0 0 12 12" className="shrink-0" aria-hidden="true">
                    <circle cx={6} cy={6} r={3} fill="#7D8F3B" />
                  </svg>{" "}
                  <span>Edge on stack</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Controls, statistics, pseudocode, complexity */}
          <div className="lg:col-span-5 space-y-6">
            {/* Controls */}
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h3 className="text-lg font-semibold text-[#4B5320]">Controls</h3>
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleRun}
                    disabled={isLocked || algorithmState === "completed"}
                    className={cn(
                      "rounded-xl px-3 py-2 text-xs font-medium transition disabled:opacity-60 disabled:cursor-not-allowed",
                      isLocked || algorithmState === "completed"
                        ? "border-[#D8CCA3] bg-[#F1E8C7] text-[#556B2F]"
                        : "bg-[#7D8F3B] text-white hover:bg-[#556B2F]"
                    )}
                  >
                    <Play className="mr-1 inline h-4 w-4" /> Start
                  </button>
                  <button
                    onClick={handlePause}
                    disabled={!isRunning}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-medium text-[#556B2F] transition disabled:opacity-60",
                      !isRunning ? "disabled:opacity-60 disabled:cursor-not-allowed" : ""
                    )}
                  >
                    <PauseIcon /> Pause
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleResume}
                    disabled={!isPaused}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-medium text-[#556B2F] transition disabled:opacity-60",
                      !isPaused ? "disabled:opacity-60 disabled:cursor-not-allowed" : ""
                    )}
                  >
                    <Play className="mr-1 inline h-4 w-4" /> Resume
                  </button>
                  <button
                    onClick={handleReset}
                    disabled={algorithmState === "idle" && steps.length === 0}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-medium text-[#556B2F] transition disabled:opacity-60",
                      (algorithmState === "idle" && steps.length === 0)
                        ? "disabled:opacity-60 disabled:cursor-not-allowed"
                        : ""
                    )}
                  >
                    <RefreshCcw className="mr-1 inline h-4 w-4" /> Reset
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleStepBack}
                    disabled={steps.length === 0 || currentStepIndex === 0 || isRunning}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-medium text-[#556B2F] transition disabled:opacity-60",
                      (steps.length === 0 || currentStepIndex === 0 || isRunning)
                        ? "disabled:opacity-60 disabled:cursor-not-allowed"
                        : ""
                    )}
                  >
                    <RotateCcw className="mr-1 inline h-4 w-4" /> Back
                  </button>
                  <button
                    onClick={handleStepForward}
                    disabled={steps.length === 0 || currentStepIndex >= steps.length - 1 || isRunning}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-3 py-2 text-xs font-medium text-[#556B2F] transition disabled:opacity-60",
                      (steps.length === 0 || currentStepIndex >= steps.length - 1 || isRunning)
                        ? "disabled:opacity-60 disabled:cursor-not-allowed"
                        : ""
                    )}
                  >
                    <Play className="mr-1 inline h-4 w-4" /> Forward
                  </button>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Playback speed</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-medium">Slow</span>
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
                      disabled={isLocked}
                      className="min-w-0 flex-1 cursor-pointer accent-[#7D8F3B] disabled:opacity-60"
                    />
                    <span className="text-[10px] font-medium">Fast</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-[#D8CCA3] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Graph tools</p>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <button
                    onClick={handleAddNode}
                    disabled={isLocked || nodes.length >= MAX_NODES}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-2 py-1 text-xs text-[#556B2F] transition disabled:opacity-60",
                      (isLocked || nodes.length >= MAX_NODES) ? "disabled:opacity-60 disabled:cursor-not-allowed" : ""
                    )}
                  >
                    <Circle className="mr-1 inline h-3 w-3" /> Add Node
                  </button>
                  <button
                    onClick={handleConnectNodes}
                    disabled={isLocked || nodes.length < 2}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-2 py-1 text-xs text-[#556B2F] transition disabled:opacity-60",
                      (isLocked || nodes.length < 2) ? "disabled:opacity-60 disabled:cursor-not-allowed" : ""
                    )}
                  >
                    <Zap className="mr-1 inline h-3 w-3" /> Add Edge
                  </button>
                  <button
                    onClick={handleLoadDefault}
                    disabled={isLocked}
                    className={cn(
                      "rounded-xl border border-[#D8CCA3] bg-white px-2 py-1 text-xs text-[#556B2F] transition disabled:opacity-60",
                      isLocked ? "disabled:opacity-60 disabled:cursor-not-allowed" : ""
                    )}
                  >
                    <RotateCcw className="mr-1 inline h-3 w-3" /> Default
                  </button>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h3 className="text-lg font-semibold text-[#4B5320]">Statistics</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">BCCs found</p>
                  <p className="mt-1 font-mono text-lg text-[#4B5320]">{bccs.length}</p>
                </div>
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Articulation points</p>
                  <p className="mt-1 font-mono text-lg text-[#4B5320]">{articulationPoints.size}</p>
                </div>
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Edges on stack</p>
                  <p className="mt-1 font-mono text-lg text-[#4B5320]">{edgeStack.length}</p>
                </div>
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Vertices</p>
                  <p className="mt-1 font-mono text-lg text-[#4B5320]">{nodes.length}</p>
                </div>
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Edges</p>
                  <p className="mt-1 font-mono text-lg text-[#4B5320]">{edges.length}</p>
                </div>
              </div>
            </div>

            {/* Pseudocode */}
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#4B5320] p-6 text-[#F7F1DD] shadow-[0_10px_30px_rgba(75,83,32,0.2)]">
              <h3 className="text-lg font-semibold text-[#AAB76A]">Pseudocode</h3>
              <div className="mt-3 space-y-1 font-mono text-xs leading-5 text-[#F7F1DD]/95">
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

            {currentStep?.explanation && (
              <div className="rounded-2xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Current Step Explanation</p>
                <p className="mt-1 text-sm text-[#4B5320]">{currentStep.explanation}</p>
              </div>
            )}

            {/* Complexity */}
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h3 className="text-lg font-semibold text-[#4B5320]">Complexity</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Time</p>
                  <p className="mt-1 font-mono text-lg text-[#4B5320]">O(V + E)</p>
                  <p className="mt-1 text-xs text-[#7A8650]">DFS visits each vertex/edge once</p>
                </div>
                <div className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Space</p>
                  <p className="mt-1 font-mono text-lg text-[#4B5320]">O(V + E)</p>
                  <p className="mt-1 text-xs text-[#7A8650]">Edge stack + arrays</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results panel */}
        {currentStep?.result === "completed" && (
          <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
            <h2 className="text-lg font-semibold text-[#4B5320] mb-4">Biconnected Components</h2>
            {bccs.length === 0 ? (
              <p className="text-sm text-[#556B2F]">No biconnected components found.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {bccs.map((component, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3"
                  >
                    <p className="text-xs font-semibold text-[#556B2F] mb-1">
                      BCC #{index + 1}
                    </p>
                    <p className="text-xs font-mono text-[#4B5320]">
                      {component.length === 0
                        ? "Isolated vertex (no edges)"
                        : component.map((e) => `(${e.from},${e.to})`).join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {articulationPoints.size > 0 && (
              <div className="mt-4 rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] p-3">
                <p className="text-xs font-semibold text-[#DC262D] mb-1">Articulation points:</p>
                <p className="text-xs font-mono text-[#DC262D]">
                  {[...articulationPoints].sort((a, b) => a - b).join(", ")}
                </p>
              </div>
            )}
          </section>
        )}

        <BeginnerGuidePanel guide={GRAPH_BEGINNER_GUIDES["biconnected-components"]} />
      </div>
    </main>
  );
}

function PauseIcon() {
  return (
    <svg
      className="inline h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </svg>
  );
}
