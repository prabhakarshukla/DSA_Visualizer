export const BELLMAN_FORD_PSEUDOCODE = [
  "1. dist[source] = 0",
  "2. for each vertex v != source: dist[v] = ∞",
  "3. repeat V - 1 times:",
  "4.   for each edge (u, v, w): check if dist[u] + w < dist[v]",
  "5.     if true: dist[v] = dist[u] + w",
  "6. for each edge (u, v, w): if dist[u] + w < dist[v] -> negative cycle",
  "7. return dist, prev",
] as const;

export type BellmanFordOperation =
  | {
      kind: "idle";
      summary: string;
    }
  | {
      kind: "init";
      sourceNode: number;
      vertexCount: number;
    }
  | {
      kind: "pass-start";
      pass: number;
      totalPasses: number;
      edgeCount: number;
    }
  | {
      kind: "edge-check";
      from: number;
      to: number;
      weight: number;
      fromDistance: number;
      candidateDistance: number;
      existingDistance: number;
      updated: boolean;
    }
  | {
      kind: "pass-complete";
      pass: number;
      totalPasses: number;
      updatedInPass: number;
    }
  | {
      kind: "cycle-check";
      edgeCount: number;
    }
  | {
      kind: "cycle-found";
      from: number;
      to: number;
      weight: number;
      fromDistance: number;
      candidateDistance: number;
      existingDistance: number;
    }
  | {
      kind: "complete";
      sourceNode: number;
      reachableCount: number;
      vertexCount: number;
    };

export function formatDistanceValue(value: number): string {
  return value === Infinity ? "∞" : String(value);
}

export function buildEdgeOperation(
  from: number,
  to: number,
  weight: number,
  fromDistance: number,
  existingDistance: number
): Extract<BellmanFordOperation, { kind: "edge-check" }> {
  const candidateDistance = fromDistance === Infinity ? Infinity : fromDistance + weight;
  const updated = fromDistance !== Infinity && candidateDistance < existingDistance;
  return {
    kind: "edge-check",
    from,
    to,
    weight,
    fromDistance,
    candidateDistance,
    existingDistance,
    updated,
  };
}

export function getPseudocodeLineForOperation(op: BellmanFordOperation): number | null {
  switch (op.kind) {
    case "idle":
      return null;
    case "init":
      return 0;
    case "pass-start":
    case "pass-complete":
      return 2;
    case "edge-check":
      return op.updated ? 4 : 3;
    case "cycle-check":
    case "cycle-found":
      return 5;
    case "complete":
      return 6;
  }
}
