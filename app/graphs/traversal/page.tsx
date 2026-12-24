"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Zap, Plus, Trash2, Settings } from "lucide-react";
import { useState, useMemo, useRef, useEffect } from "react";
import { GRAPH_COLORS, NODE_RADIUS, EDGE_STROKE_WIDTH, EDGE_STROKE_WIDTH_ACTIVE, GraphAlgorithmGuideCards, generateNodePosition } from "@/components/graph-engine";
import { BeginnerGuidePanel } from "@/components/learning/beginner-guide-panel";
import { GRAPH_BEGINNER_GUIDES } from "@/lib/learning/graphs";

type GraphNode = {
  id: number;
  x: number;
  y: number;
};

type Edge = {
  from: number;
  to: number;
};

type TraversalType = "bfs" | "dfs" | "idle";

type QueueState = {
  queue: number[];
  dequeued: number[];
};

type RecursionStack = {
  stack: number[];
  returned: number[];
};

type SpeedLevel = "slow" | "medium" | "fast";

type TraversalSnapshot = {
  stepNumber: number;
  mode: "bfs" | "dfs";
  visitedNodes: number[];
  traversalOrder: number[];
  activeNode: number | null;
  activeEdges: Array<{ from: number; to: number }>;
  traversalSteps: string[];
  queueState: QueueState;
  recursionStack: RecursionStack;
  activePseudocodeLine: number | null;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function GraphTraversalPage() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [nextNodeId, setNextNodeId] = useState(1);

  const [visitedNodes, setVisitedNodes] = useState<number[]>([]);
  const [traversalOrder, setTraversalOrder] = useState<number[]>([]);
  const [activeNode, setActiveNode] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeTraversal, setActiveTraversal] = useState<TraversalType>("idle");
  const [traversalSteps, setTraversalSteps] = useState<string[]>([
    "Build your graph and select a traversal method.",
  ]);
  const [queueState, setQueueState] = useState<QueueState>({ queue: [], dequeued: [] });
  const [activeEdges, setActiveEdges] = useState<Array<{ from: number; to: number }>>([]);
  const [recursionStack, setRecursionStack] = useState<RecursionStack>({ stack: [], returned: [] });
  const [speed, setSpeed] = useState<SpeedLevel>("medium");
  const [snapshots, setSnapshots] = useState<TraversalSnapshot[]>([]);
  const [currentSnapshotIndex, setCurrentSnapshotIndex] = useState(0);
  const [activePseudocodeLine, setActivePseudocodeLine] = useState<number | null>(null);
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const runIdRef = useRef(0);
  const pauseRef = useRef(false);
  const autoplayRef = useRef<NodeJS.Timeout | null>(null);
  const speedRef = useRef<SpeedLevel>("medium");

  const [sourceNode, setSourceNode] = useState<number | null>(null);
  const [destNode, setDestNode] = useState<number | null>(null);
  const [draggingNode, setDraggingNode] = useState<number | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const didDragRef = useRef(false);
  const dragOriginRef = useRef({ x: 0, y: 0 });

  const adjacencyList = useMemo(() => {
    const list: Record<number, number[]> = {};
    nodes.forEach((n) => {
      list[n.id] = [];
    });
    edges.forEach((e) => {
      if (!list[e.from].includes(e.to)) {
        list[e.from].push(e.to);
      }
      if (!list[e.to].includes(e.from)) {
        list[e.to].push(e.from);
      }
    });
    Object.keys(list).forEach((key) => {
      list[parseInt(key)].sort((a, b) => a - b);
    });
    return list;
  }, [nodes, edges]);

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

  const speedSleep = (ms: number) => sleep(ms * getSpeedMultiplier(speedRef.current));

  const waitGate = async (ms: number, runId: number) => {
    await speedSleep(ms);
    while (pauseRef.current && runIdRef.current === runId) {
      await sleep(120);
    }
    return runIdRef.current === runId;
  };

  const applySnapshot = (snapshot: TraversalSnapshot) => {
    setActiveTraversal(snapshot.mode);
    setVisitedNodes([...snapshot.visitedNodes]);
    setTraversalOrder([...snapshot.traversalOrder]);
    setActiveNode(snapshot.activeNode);
    setActiveEdges([...snapshot.activeEdges]);
    setTraversalSteps([...snapshot.traversalSteps]);
    setQueueState({
      queue: [...snapshot.queueState.queue],
      dequeued: [...snapshot.queueState.dequeued],
    });
    setRecursionStack({
      stack: [...snapshot.recursionStack.stack],
      returned: [...snapshot.recursionStack.returned],
    });
    setActivePseudocodeLine(snapshot.activePseudocodeLine);
  };

  const handlePreviousStep = () => {
    if (snapshots.length === 0 || currentSnapshotIndex <= 0 || isAnimating) return;
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
      setIsAutoplay(false);
    }
    const next = currentSnapshotIndex - 1;
    setCurrentSnapshotIndex(next);
    applySnapshot(snapshots[next]);
  };

  const handleNextStep = () => {
    if (snapshots.length === 0 || currentSnapshotIndex >= snapshots.length - 1 || isAnimating) return;
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
      setIsAutoplay(false);
    }
    const next = currentSnapshotIndex + 1;
    setCurrentSnapshotIndex(next);
    applySnapshot(snapshots[next]);
  };

  const toggleAutoplay = () => {
    if (snapshots.length === 0 || isAnimating) return;
    if (isAutoplay) {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
      autoplayRef.current = null;
      setIsAutoplay(false);
      return;
    }
    if (currentSnapshotIndex >= snapshots.length - 1) {
      setCurrentSnapshotIndex(0);
      applySnapshot(snapshots[0]);
    }
    setIsAutoplay(true);
    autoplayRef.current = setInterval(() => {
      setCurrentSnapshotIndex((prev) => {
        if (prev < snapshots.length - 1) {
          const next = prev + 1;
          applySnapshot(snapshots[next]);
          return next;
        }
        if (autoplayRef.current) clearInterval(autoplayRef.current);
        autoplayRef.current = null;
        setIsAutoplay(false);
        return prev;
      });
    }, 650 * getSpeedMultiplier(speedRef.current));
  };

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const handleAddNode = () => {
    const newId = nextNodeId;
    const targetCount = nodes.length + 1;
    let position = generateNodePosition(targetCount, nodes.length);
    const isOverlapping = (candidate: { x: number; y: number }) =>
      nodes.some((n) => Math.hypot(n.x - candidate.x, n.y - candidate.y) < 12);

    if (isOverlapping(position)) {
      for (let attempt = 0; attempt < 24; attempt += 1) {
        const angle = -Math.PI / 2 + (attempt / 24) * 2 * Math.PI;
        const radius = attempt % 2 === 0 ? 34 : 20;
        const candidate = {
          x: Math.max(12, Math.min(88, 50 + radius * Math.cos(angle))),
          y: Math.max(12, Math.min(88, 50 + radius * Math.sin(angle))),
        };
        if (!isOverlapping(candidate)) {
          position = candidate;
          break;
        }
      }
    }

    setNodes([...nodes, { id: newId, x: position.x, y: position.y }]);
    setNextNodeId(newId + 1);
  };

  const handleDeleteNode = (id: number) => {
    setNodes(nodes.filter((n) => n.id !== id));
    setEdges(edges.filter((e) => e.from !== id && e.to !== id));
    if (sourceNode === id) setSourceNode(null);
    if (destNode === id) setDestNode(null);
  };

  const handleConnectNodes = () => {
    if (sourceNode === null || destNode === null) return;
    if (sourceNode === destNode) return;

    const edgeExists = edges.some(
      (e) => (e.from === sourceNode && e.to === destNode) || (e.from === destNode && e.to === sourceNode)
    );

    if (!edgeExists) {
      setEdges([...edges, { from: sourceNode, to: destNode }]);
    }

    setSourceNode(null);
    setDestNode(null);
  };

  const handleDeleteEdge = (from: number, to: number) => {
    setEdges(edges.filter((e) => !((e.from === from && e.to === to) || (e.from === to && e.to === from))));
  };

  const handleClearGraph = () => {
    setNodes([]);
    setEdges([]);
    setNextNodeId(1);
    setSourceNode(null);
    setDestNode(null);
    handleReset();
  };

  const handleSvgMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isAnimating) return;
    didDragRef.current = false;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    for (const node of nodes) {
      const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
      if (distance < 5) {
        setDraggingNode(node.id);
        setDragStart({ x: x - node.x, y: y - node.y });
        dragOriginRef.current = { x, y };
        return;
      }
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (draggingNode === null) return;

    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    if (Math.hypot(rawX - dragOriginRef.current.x, rawY - dragOriginRef.current.y) > 0.8) {
      didDragRef.current = true;
    }
    const x = rawX - dragStart.x;
    const y = rawY - dragStart.y;

    setNodes(
      nodes.map((n) =>
        n.id === draggingNode
          ? { ...n, x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) }
          : n
      )
    );
  };

  const handleSvgMouseUp = () => {
    if (draggingNode !== null) {
      setDraggingNode(null);
    }
  };

  const handleBFS = async () => {
    if (isAnimating || nodes.length === 0) return;
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
    setIsAutoplay(false);
    const runId = ++runIdRef.current;
    pauseRef.current = false;
    setIsPaused(false);
    setIsAnimating(true);
    setVisitedNodes([]);
    setTraversalOrder([]);
    setTraversalSteps([]);
    setSnapshots([]);
    setCurrentSnapshotIndex(0);
    setActiveTraversal("bfs");
    setQueueState({ queue: [], dequeued: [] });
    setActiveEdges([]);

    const visited = new Set<number>();
    const queue: number[] = [nodes[0].id];
    const order: number[] = [];
    const steps: string[] = [];
    const localSnapshots: TraversalSnapshot[] = [];

    const pushBfsSnapshot = (
      line: number | null,
      activeNodeVal: number | null,
      activeEdgesVal: Array<{ from: number; to: number }>
    ) => {
      setActivePseudocodeLine(line);
      localSnapshots.push({
        stepNumber: localSnapshots.length,
        mode: "bfs",
        visitedNodes: Array.from(visited),
        traversalOrder: [...order],
        activeNode: activeNodeVal,
        activeEdges: [...activeEdgesVal],
        traversalSteps: [...steps],
        queueState: { queue: [...queue], dequeued: [...order] },
        recursionStack: { stack: [], returned: [] },
        activePseudocodeLine: line,
      });
      setSnapshots([...localSnapshots]);
      setCurrentSnapshotIndex(localSnapshots.length - 1);
    };

    visited.add(nodes[0].id);
    setVisitedNodes([nodes[0].id]);
    setQueueState({ queue: [nodes[0].id], dequeued: [] });
    steps.push(`Initialize BFS: Add node ${nodes[0].id} to queue`);
    setTraversalSteps([...steps]);
    pushBfsSnapshot(1, null, []);
    if (!(await waitGate(500, runId))) return;

    while (queue.length > 0) {
      if (runIdRef.current !== runId) return;
      const node = queue.shift()!;
      order.push(node);
      setTraversalOrder([...order]);
      setActiveNode(node);
      setQueueState((prev) => ({ queue: [...queue], dequeued: [...prev.dequeued, node] }));
      steps.push(`Dequeue node ${node} - Process it`);
      setTraversalSteps([...steps]);
      pushBfsSnapshot(3, node, []);
      if (!(await waitGate(600, runId))) return;

      const neighbors = adjacencyList[node] || [];
      const unvisitedNeighbors: number[] = [];

      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          unvisitedNeighbors.push(neighbor);
        }
      }

      if (unvisitedNeighbors.length > 0) {
        steps.push(`Found unvisited neighbors of node ${node}: ${unvisitedNeighbors.join(", ")}`);
        setTraversalSteps([...steps]);
        pushBfsSnapshot(4, node, []);
        if (!(await waitGate(400, runId))) return;

        for (const neighbor of unvisitedNeighbors) {
          const edgeArr = [{ from: node, to: neighbor }];
          setActiveEdges(edgeArr);
          steps.push(`Explore edge ${node} → ${neighbor}`);
          setTraversalSteps([...steps]);
          pushBfsSnapshot(4, node, edgeArr);
          if (!(await waitGate(300, runId))) return;

          visited.add(neighbor);
          queue.push(neighbor);
          setVisitedNodes([...Array.from(visited)]);
          setQueueState({ queue: [...queue], dequeued: [...order] });
          steps.push(`Add node ${neighbor} to queue (FIFO order)`);
          setTraversalSteps([...steps]);
          pushBfsSnapshot(6, node, edgeArr);
          if (!(await waitGate(400, runId))) return;
        }
      } else {
        steps.push(`Node ${node} has no unvisited neighbors`);
        setTraversalSteps([...steps]);
        pushBfsSnapshot(4, node, []);
        if (!(await waitGate(300, runId))) return;
      }
    }

    if (runIdRef.current !== runId) return;

    setActiveEdges([]);
    steps.push(`✓ BFS Traversal Complete`);
    steps.push(`Final order: ${order.join(" → ")}`);
    setTraversalSteps([...steps]);
    setActiveNode(null);
    setQueueState({ queue: [], dequeued: order });
    pushBfsSnapshot(7, null, []);
    setIsAnimating(false);
  };

  const handleDFS = async () => {
    if (isAnimating || nodes.length === 0) return;
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
    setIsAutoplay(false);
    const runId = ++runIdRef.current;
    pauseRef.current = false;
    setIsPaused(false);
    setIsAnimating(true);
    setVisitedNodes([]);
    setTraversalOrder([]);
    setTraversalSteps([]);
    setSnapshots([]);
    setCurrentSnapshotIndex(0);
    setActiveTraversal("dfs");
    setActiveEdges([]);
    setRecursionStack({ stack: [], returned: [] });

    const visited = new Set<number>();
    const order: number[] = [];
    const steps: string[] = [];
    const startNodeId = nodes[0].id;
    let stackLocal: number[] = [startNodeId];
    let returnedLocal: number[] = [];
    const localSnapshots: TraversalSnapshot[] = [];

    const pushDfsSnapshot = (
      line: number | null,
      activeNodeVal: number | null,
      activeEdgesVal: Array<{ from: number; to: number }>
    ) => {
      setActivePseudocodeLine(line);
      localSnapshots.push({
        stepNumber: localSnapshots.length,
        mode: "dfs",
        visitedNodes: Array.from(visited),
        traversalOrder: [...order],
        activeNode: activeNodeVal,
        activeEdges: [...activeEdgesVal],
        traversalSteps: [...steps],
        queueState: { queue: [], dequeued: [] },
        recursionStack: { stack: [...stackLocal], returned: [...returnedLocal] },
        activePseudocodeLine: line,
      });
      setSnapshots([...localSnapshots]);
      setCurrentSnapshotIndex(localSnapshots.length - 1);
    };

    steps.push(`Initialize DFS: Call dfs(${startNodeId})`);
    setTraversalSteps([...steps]);
    setRecursionStack({ stack: [startNodeId], returned: [] });
    pushDfsSnapshot(0, null, []);
    if (!(await waitGate(500, runId))) return;

    const dfsHelper = async (node: number) => {
      if (runIdRef.current !== runId) return;
      visited.add(node);
      order.push(node);
      setVisitedNodes([...Array.from(visited)]);
      setTraversalOrder([...order]);
      setActiveNode(node);
      steps.push(`Visit node ${node} - Mark as visited`);
      setTraversalSteps([...steps]);
      pushDfsSnapshot(1, node, []);
      if (!(await waitGate(600, runId))) return;

      const neighbors = adjacencyList[node] || [];
      const unvisitedNeighbors = neighbors.filter((n) => !visited.has(n));

      if (unvisitedNeighbors.length > 0) {
        steps.push(`Node ${node} has unvisited neighbors: ${unvisitedNeighbors.join(", ")}`);
        setTraversalSteps([...steps]);
        pushDfsSnapshot(2, node, []);
        if (!(await waitGate(400, runId))) return;

        for (const neighbor of unvisitedNeighbors) {
          if (runIdRef.current !== runId) return;
          const edgeArr = [{ from: node, to: neighbor }];
          setActiveEdges(edgeArr);
          steps.push(`Explore edge ${node} → ${neighbor} (move deeper)`);
          setTraversalSteps([...steps]);
          pushDfsSnapshot(2, node, edgeArr);
          if (!(await waitGate(400, runId))) return;

          stackLocal = [...stackLocal, neighbor];
          setRecursionStack({ stack: [...stackLocal], returned: [...returnedLocal] });
          steps.push(`Call dfs(${neighbor}) - Push to recursion stack`);
          setTraversalSteps([...steps]);
          pushDfsSnapshot(4, node, edgeArr);
          if (!(await waitGate(300, runId))) return;

          await dfsHelper(neighbor);
          if (runIdRef.current !== runId) return;

          stackLocal = stackLocal.slice(0, -1);
          returnedLocal = [...returnedLocal, neighbor];
          setRecursionStack({ stack: [...stackLocal], returned: [...returnedLocal] });
          steps.push(`Return from dfs(${neighbor}) - Backtrack to node ${node}`);
          setTraversalSteps([...steps]);
          pushDfsSnapshot(2, node, []);
          if (!(await waitGate(400, runId))) return;
        }
      } else {
        steps.push(`Node ${node} has no unvisited neighbors - Backtrack`);
        setTraversalSteps([...steps]);
        pushDfsSnapshot(2, node, []);
        if (!(await waitGate(300, runId))) return;
      }
    };

    await dfsHelper(startNodeId);
    if (runIdRef.current !== runId) return;

    setActiveEdges([]);
    setActiveNode(null);
    stackLocal = [];
    returnedLocal = [...order];
    setRecursionStack({ stack: [], returned: order });
    steps.push(`✓ DFS Traversal Complete`);
    steps.push(`Final order: ${order.join(" → ")}`);
    setTraversalSteps([...steps]);
    pushDfsSnapshot(5, null, []);
    setIsAnimating(false);
  };

  const handleTogglePause = () => {
    if (!isAnimating) return;
    const next = !pauseRef.current;
    pauseRef.current = next;
    setIsPaused(next);
  };

  const handleReset = () => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
    setIsAutoplay(false);
    runIdRef.current += 1;
    pauseRef.current = false;
    setIsPaused(false);
    setIsAnimating(false);
    setVisitedNodes([]);
    setTraversalOrder([]);
    setActiveNode(null);
    setActiveTraversal("idle");
    setTraversalSteps(["Build your graph and select a traversal method."]);
    setQueueState({ queue: [], dequeued: [] });
    setActiveEdges([]);
    setRecursionStack({ stack: [], returned: [] });
    setSnapshots([]);
    setCurrentSnapshotIndex(0);
    setActivePseudocodeLine(null);
  };

  useEffect(() => {
    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
      runIdRef.current += 1;
      pauseRef.current = false;
    };
  }, []);

  const svgHeight = 400;
  const svgWidth = 600;

  return (
    <main className="min-h-screen bg-[#F1E8C7] px-4 py-10 text-[#4B5320] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <Link href="/graphs" className="inline-flex items-center text-sm font-medium text-[#556B2F] hover:text-[#4B5320]">
          &larr; Back to graphs
        </Link>

        <section className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)] sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#4B5320] sm:text-4xl">Graph Traversal Visualizer</h1>
          <p className="mt-3 max-w-3xl text-[#556B2F]">
            Create your own graphs and explore BFS and DFS traversal algorithms in real-time
          </p>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3">
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
                <h2 className="mb-4 text-lg font-semibold text-[#4B5320]">Graph Canvas</h2>

                <div className="flex justify-center overflow-x-auto rounded-2xl bg-[#F1E8C7] p-4">
                  <svg
                    width={svgWidth}
                    height={svgHeight}
                    className="flex-shrink-0 cursor-grab active:cursor-grabbing"
                    onMouseDown={handleSvgMouseDown}
                    onMouseMove={handleSvgMouseMove}
                    onMouseUp={handleSvgMouseUp}
                    onMouseLeave={handleSvgMouseUp}
                    onClick={(e) => {
                      if (isAnimating || didDragRef.current) {
                        didDragRef.current = false;
                        return;
                      }
                      const svg = e.currentTarget;
                      const rect = svg.getBoundingClientRect();
                      const x = ((e.clientX - rect.left) / rect.width) * 100;
                      const y = ((e.clientY - rect.top) / rect.height) * 100;

                      for (const node of nodes) {
                        const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
                        if (distance < 5) {
                          if (sourceNode === node.id) {
                            setSourceNode(null);
                          } else if (sourceNode === null) {
                            setSourceNode(node.id);
                          } else if (destNode === node.id) {
                            setDestNode(null);
                          } else {
                            setDestNode(node.id);
                          }
                          return;
                        }
                      }
                    }}
                  >
                    {edges.map((edge, idx) => {
                      const fromNode = nodes.find((n) => n.id === edge.from);
                      const toNode = nodes.find((n) => n.id === edge.to);
                      if (!fromNode || !toNode) return null;

                      const x1 = (fromNode.x / 100) * svgWidth;
                      const y1 = (fromNode.y / 100) * svgHeight;
                      const x2 = (toNode.x / 100) * svgWidth;
                      const y2 = (toNode.y / 100) * svgHeight;

                      const isActive = activeEdges.some(
                        (e) => (e.from === edge.from && e.to === edge.to) || (e.from === edge.to && e.to === edge.from)
                      );

                      return (
                        <motion.line
                          key={`edge-${idx}`}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={isActive ? GRAPH_COLORS.edge.active : GRAPH_COLORS.edge.normal}
                          strokeWidth={isActive ? EDGE_STROKE_WIDTH_ACTIVE : EDGE_STROKE_WIDTH}
                          animate={{
                            opacity: isActive ? 1 : 0.6,
                          }}
                          transition={{ duration: 0.3 }}
                          className="transition-all"
                        />
                      );
                    })}

                    <AnimatePresence>
                      {nodes.map((node) => {
                        const x = (node.x / 100) * svgWidth;
                        const y = (node.y / 100) * svgHeight;
                        const isVisited = visitedNodes.includes(node.id);
                        const isActive = activeNode === node.id;
                        const isSourceOrDest = sourceNode === node.id || destNode === node.id;
                        let fillColor: string = GRAPH_COLORS.node.default.fill;
                        let strokeColor: string = GRAPH_COLORS.node.default.stroke;

                        if (isActive) {
                          fillColor = GRAPH_COLORS.node.current.fill;
                          strokeColor = GRAPH_COLORS.node.current.stroke;
                        } else if (isSourceOrDest) {
                          fillColor = GRAPH_COLORS.node.visited.fill;
                          strokeColor = GRAPH_COLORS.node.visited.stroke;
                        } else if (isVisited) {
                          fillColor = GRAPH_COLORS.node.visited.fill;
                          strokeColor = GRAPH_COLORS.node.visited.stroke;
                        }

                        return (
                          <motion.g
                            key={`node-${node.id}`}
                            role="button"
                            tabIndex={0}
                            aria-label={`Node ${node.id}`}
                            style={{ cursor: isAnimating ? "default" : "pointer" }}
                            onKeyDown={(e) => {
                              if (isAnimating) return;
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                if (sourceNode === node.id) {
                                  setSourceNode(null);
                                } else if (sourceNode === null) {
                                  setSourceNode(node.id);
                                } else if (destNode === node.id) {
                                  setDestNode(null);
                                } else {
                                  setDestNode(node.id);
                                }
                              }
                            }}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            whileHover={{ scale: 1.15 }}
                            transition={{ type: "spring", stiffness: 260, damping: 20 }}
                          >
                            <motion.circle
                              cx={x}
                              cy={y}
                              r={NODE_RADIUS}
                              initial={{ r: NODE_RADIUS }}
                              fill={fillColor}
                              stroke={strokeColor}
                              strokeWidth={isSourceOrDest || isActive ? EDGE_STROKE_WIDTH_ACTIVE : EDGE_STROKE_WIDTH}
                              animate={{
                                r: isActive ? NODE_RADIUS + 4 : isSourceOrDest ? NODE_RADIUS + 2 : NODE_RADIUS,
                              }}
                              transition={{ duration: 0.3 }}
                              className="transition-all duration-300"
                            />
                            <text
                              x={x}
                              y={y}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              className="pointer-events-none text-sm font-bold"
                              fill="#4B5320"
                            >
                              {node.id}
                            </text>
                          </motion.g>
                        );
                      })}
                    </AnimatePresence>
                  </svg>
                </div>

                {nodes.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-6 rounded-2xl border-2 border-dashed border-[#D8CCA3] bg-[#F1E8C7] p-8 text-center"
                  >
                    <p className="text-sm text-[#556B2F]">Create nodes to start building your graph</p>
                  </motion.div>
                )}

                <div className="mt-4 rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Traversal Order</p>
                  <p className="mt-2 text-sm font-mono text-[#4B5320]">
                    {traversalOrder.length > 0 ? traversalOrder.join(" → ") : "—"}
                  </p>
                </div>

                {activeTraversal === "bfs" && (queueState.queue.length > 0 || queueState.dequeued.length > 0) && (
                  <div className="mt-4 rounded-2xl border border-[#AAB76A] bg-[#F7F1DD] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Queue State (FIFO)</p>
                    <div className="mt-3 space-y-2">
                      {queueState.queue.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[#556B2F]">Current Queue:</p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {queueState.queue.map((node, idx) => (
                              <motion.div
                                key={`queue-${node}-${idx}`}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="rounded-lg border border-[#7D8F3B] bg-white px-2 py-1 text-xs font-mono text-[#4B5320]"
                              >
                                {node}
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                      {queueState.dequeued.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[#556B2F]">Dequeued:</p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {queueState.dequeued.map((node, idx) => (
                              <motion.div
                                key={`dequeued-${node}-${idx}`}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="rounded-lg border border-[#D8CCA3] bg-[#F1E8C7] px-2 py-1 text-xs font-mono text-[#556B2F] line-through"
                              >
                                {node}
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTraversal === "dfs" && (recursionStack.stack.length > 0 || recursionStack.returned.length > 0) && (
                  <div className="mt-4 rounded-2xl border border-[#AAB76A] bg-[#F7F1DD] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Recursion Stack (LIFO)</p>
                    <div className="mt-3 space-y-2">
                      {recursionStack.stack.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[#556B2F]">Call Stack:</p>
                          <div className="mt-1 flex flex-col gap-1">
                            {recursionStack.stack.map((node, idx) => (
                              <motion.div
                                key={`stack-${node}-${idx}`}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="rounded-lg border border-[#7D8F3B] bg-white px-2 py-1 text-xs font-mono text-[#4B5320]"
                                style={{ marginLeft: `${idx * 12}px` }}
                              >
                                dfs({node})
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                      {recursionStack.returned.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[#556B2F]">Returned:</p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {recursionStack.returned.map((node, idx) => (
                              <motion.div
                                key={`returned-${node}-${idx}`}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="rounded-lg border border-[#D8CCA3] bg-[#F1E8C7] px-2 py-1 text-xs font-mono text-[#556B2F] line-through"
                              >
                                {node}
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
                <h2 className="mb-4 text-lg font-semibold text-[#4B5320]">Adjacency List</h2>
                <div className="space-y-2 text-sm text-[#4B5320] font-mono">
                  {nodes.length === 0 ? (
                    <p className="text-[#556B2F]">No nodes yet</p>
                  ) : (
                    nodes.map((node) => (
                      <div key={node.id} className="flex items-center gap-2">
                        <span className="font-semibold text-[#7D8F3B]">{node.id}</span>
                        <span className="text-[#556B2F]">→</span>
                        <span>{(adjacencyList[node.id] || []).length > 0 ? `[${adjacencyList[node.id].join(", ")}]` : "[]"}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#4B5320]">
                <Settings className="h-4 w-4" /> Graph Builder
              </h3>

              <div className="space-y-3">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddNode}
                  disabled={isAnimating}
                  className="w-full rounded-xl bg-[#7D8F3B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#556B2F] disabled:opacity-50"
                >
                  <Plus className="mb-1 inline h-4 w-4" /> Add Node
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConnectNodes}
                  disabled={sourceNode === null || destNode === null || isAnimating}
                  className="w-full rounded-xl bg-[#9CA763] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#7D8F3B] disabled:opacity-50"
                >
                  <Zap className="mb-1 inline h-4 w-4" /> Connect Nodes
                </motion.button>

                {(sourceNode !== null || destNode !== null) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg border border-[#AAB76A] bg-[#F1E8C7] p-3 text-xs text-[#556B2F]"
                  >
                    {sourceNode !== null && destNode !== null
                      ? `Connect node ${sourceNode} → ${destNode}`
                      : sourceNode !== null
                        ? `Source: Node ${sourceNode} (click another to set destination)`
                        : `Destination: Node ${destNode} (click another to set source)`}
                  </motion.div>
                )}

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleClearGraph}
                  disabled={isAnimating || nodes.length === 0}
                  className="w-full rounded-xl border-2 border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="mb-1 inline h-4 w-4" /> Clear Graph
                </motion.button>
              </div>
            </div>

            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <h3 className="mb-4 text-lg font-semibold text-[#4B5320]">Traversal Controls</h3>

              <div className="space-y-4">
                <div className="rounded-2xl border border-[#D8CCA3] bg-[#F1E8C7] p-4">
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">
                    Speed: {speed.charAt(0).toUpperCase() + speed.slice(1)}
                  </label>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-xs font-medium text-[#556B2F]">Slow</span>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      value={speed === "slow" ? 0 : speed === "medium" ? 1 : 2}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setSpeed(val === 0 ? "slow" : val === 1 ? "medium" : "fast");
                      }}
                      disabled={isAnimating}
                      className="flex-1 cursor-pointer accent-[#7D8F3B] disabled:opacity-50"
                    />
                    <span className="text-xs font-medium text-[#556B2F]">Fast</span>
                  </div>
                  <div className="mt-2 text-xs text-[#556B2F]">
                    {speed === "slow"
                      ? "More time to understand each step"
                      : speed === "fast"
                        ? "Quick overview of the traversal"
                        : "Balanced pace for learning"}
                  </div>
                </div>

                <div className="space-y-2">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBFS}
                    disabled={isAnimating || nodes.length === 0}
                    className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-white transition ${
                      isAnimating && activeTraversal === "bfs"
                        ? "bg-[#7D8F3B] ring-2 ring-[#556B2F]"
                        : "bg-[#7D8F3B] hover:bg-[#556B2F]"
                    } disabled:opacity-50`}
                  >
                    <Zap className="mb-1 inline h-4 w-4" /> Run BFS
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDFS}
                    disabled={isAnimating || nodes.length === 0}
                    className={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-white transition ${
                      isAnimating && activeTraversal === "dfs"
                        ? "bg-[#9CA763] ring-2 ring-[#556B2F]"
                        : "bg-[#9CA763] hover:bg-[#7D8F3B]"
                    } disabled:opacity-50`}
                  >
                    <Zap className="mb-1 inline h-4 w-4" /> Run DFS
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleReset}
                    className="w-full rounded-xl border-2 border-[#7D8F3B] bg-white px-4 py-2.5 text-sm font-medium text-[#7D8F3B] transition hover:bg-[#F1E8C7]"
                  >
                    <RotateCcw className="mb-1 inline h-4 w-4" /> Reset
                  </motion.button>
                  {isAnimating && (
                    <button
                      type="button"
                      onClick={handleTogglePause}
                      className="w-full rounded-xl border border-[#D8CCA3] bg-[#F1E8C7] px-4 py-2 text-xs font-semibold text-[#4B5320] transition hover:bg-[#E2E7C3]"
                    >
                      {isPaused ? "Resume" : "Pause"}
                    </button>
                  )}
                  {snapshots.length > 0 && !isAnimating && (
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={handlePreviousStep}
                        disabled={currentSnapshotIndex <= 0}
                        className="rounded-lg border border-[#D8CCA3] bg-white px-2 py-1.5 text-xs font-semibold text-[#556B2F] disabled:opacity-50"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={toggleAutoplay}
                        className="rounded-lg bg-[#7D8F3B] px-2 py-1.5 text-xs font-semibold text-white"
                      >
                        {isAutoplay ? "Pause" : "Auto"}
                      </button>
                      <button
                        type="button"
                        onClick={handleNextStep}
                        disabled={currentSnapshotIndex >= snapshots.length - 1}
                        className="rounded-lg border border-[#D8CCA3] bg-white px-2 py-1.5 text-xs font-semibold text-[#556B2F] disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#D8CCA3] bg-[#F7F1DD]/90 p-6 shadow-[0_10px_30px_rgba(75,83,32,0.08)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[#4B5320]">
                  {activeTraversal === "bfs" ? "BFS Traversal" : activeTraversal === "dfs" ? "DFS Traversal" : "About Graph Traversal"}
                </h3>
                {activeTraversal !== "idle" && (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
                    className="h-3 w-3 rounded-full bg-[#7D8F3B]"
                  />
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Steps</p>
                  <ul className="mt-2 space-y-1 text-sm text-[#4B5320]">
                    {traversalSteps.slice(0, 6).map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#7D8F3B]" />
                        <span>{step}</span>
                      </li>
                    ))}
                    {traversalSteps.length > 6 && (
                      <li className="text-xs italic text-[#556B2F]">
                        ... and {traversalSteps.length - 6} more steps
                      </li>
                    )}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Time Complexity</p>
                  <p className="mt-1 rounded-lg border border-[#AAB76A] bg-[#F1E8C7] px-2 py-1 text-sm font-semibold text-[#7D8F3B]">
                    {activeTraversal === "bfs" || activeTraversal === "dfs" ? "O(V + E)" : "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#556B2F]">Status</p>
                  <motion.p
                    animate={{ opacity: isAnimating ? [0.7, 1, 0.7] : 1 }}
                    transition={{ repeat: isAnimating ? Number.POSITIVE_INFINITY : 0, duration: 1.5 }}
                    className="mt-1 text-sm font-medium text-[#4B5320]"
                  >
                    {isAnimating
                      ? `${activeTraversal === "bfs" ? "BFS" : "DFS"} in progress...`
                      : visitedNodes.length > 0
                        ? `Complete (${visitedNodes.length} nodes visited)`
                        : "Ready to start"}
                  </motion.p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <GraphAlgorithmGuideCards
          operation={
            activeTraversal === "bfs"
              ? "Breadth-First Search (BFS)"
              : activeTraversal === "dfs"
                ? "Depth-First Search (DFS)"
                : "Graph Traversal (BFS / DFS)"
          }
          concept={
            activeTraversal === "dfs"
              ? "DFS explores as deep as possible along each branch using a recursion stack before backtracking."
              : "BFS explores vertices level by level from the start node using a FIFO queue."
          }
          steps={
            traversalSteps.length > 1 || (traversalSteps.length === 1 && activeTraversal !== "idle")
              ? traversalSteps.slice(-5)
              : [
                  "Start at the first vertex and mark it visited.",
                  "Use a queue (BFS) or recursion stack (DFS) to track pending vertices.",
                  "Visit each unvisited neighbor and record the traversal order.",
                ]
          }
          resultLabel="Traversal order"
          resultValue={traversalOrder.length > 0 ? traversalOrder.join(" → ") : "Run BFS or DFS to view traversal order"}
          timeComplexity="O(V + E)"
          examNote="BFS guarantees shortest paths in unweighted graphs; DFS is ideal for cycle detection and topological sorting."
          pseudocode={
            activeTraversal === "dfs"
              ? [
                  "DFS(u):",
                  "  mark u as visited",
                  "  for each neighbor v of u:",
                  "    if v is not visited:",
                  "      DFS(v)",
                  "  return",
                ]
              : [
                  "BFS(start):",
                  "  mark start as visited, enqueue(start)",
                  "  while queue is not empty:",
                  "    u = dequeue()",
                  "    for each neighbor v of u:",
                  "      if v is not visited:",
                  "        mark v as visited, enqueue(v)",
                  "  return order",
                ]
          }
          activeLine={activePseudocodeLine}
        />

        <BeginnerGuidePanel guide={GRAPH_BEGINNER_GUIDES["traversal"]} />
      </div>
    </main>
  );
}
