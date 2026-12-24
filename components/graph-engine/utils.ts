import type { EdgeGeometry, Point } from "./types";

export const NODE_RADIUS = 22;
export const EDGE_STROKE_WIDTH = 2.5;
export const EDGE_STROKE_WIDTH_ACTIVE = 3.5;
export const EDGE_STROKE_WIDTH_SELECTED = 3;
export const EDGE_STROKE_WIDTH_PATH = 4;
export const EDGE_STROKE_WIDTH_MST = 4;
export const EDGE_STROKE_WIDTH_CYCLE = 4;

export const ARROW_GAP = 6;
export const ARROW_LENGTH = 14;
export const ARROW_WIDTH = 11;

export const GRAPH_COLORS = {
  node: {
    default: { fill: "#F7F1DD", stroke: "#D8CCA3" },
    current: { fill: "#AAB76A", stroke: "#556B2F" },
    visited: { fill: "#F1E8C7", stroke: "#7D8F3B" },
    completed: { fill: "#4B5320", stroke: "#4B5320" },
  },
  edge: {
    normal: "#D8CCA3",
    active: "#7D8F3B",
    selected: "#FED66A",
    shortestPath: "#4B5320",
    mst: "#4B5320",
    cycle: "#DC2626",
  },
  edgeArrow: {
    normal: "#7D8F3B",
    active: "#556B2F",
    selected: "#AAB76A",
    shortestPath: "#4B5320",
    mst: "#4B5320",
    cycle: "#DC2626",
  },
} as const;

export const getNodeRadius = (nodeCount: number): number => {
  if (nodeCount <= 6) return 22;
  if (nodeCount <= 10) return 20;
  if (nodeCount <= 15) return 18;
  return 16;
};

export const generateNodePosition = (nodeCount: number, index: number) => {
  if (nodeCount <= 1) {
    return { x: 50, y: 50 };
  }

  // Use a two-ring padded elliptical layout for larger graphs so nodes stay well-spaced
  if (nodeCount > 10) {
    const outerCount = Math.ceil(nodeCount * 0.65);
    const isOuter = index < outerCount;
    const ringCount = isOuter ? outerCount : nodeCount - outerCount;
    const ringIndex = isOuter ? index : index - outerCount;
    const angleOffset = isOuter ? -Math.PI / 2 : -Math.PI / 2 + Math.PI / Math.max(ringCount, 1);
    const angle = angleOffset + (ringIndex / Math.max(ringCount, 1)) * 2 * Math.PI;
    const rx = isOuter ? 39 : 19;
    const ry = isOuter ? 37 : 18;
    const x = 50 + rx * Math.cos(angle);
    const y = 50 + ry * Math.sin(angle);
    return { x: Math.max(10, Math.min(90, x)), y: Math.max(12, Math.min(88, y)) };
  }

  const angle = -Math.PI / 2 + (index / Math.max(nodeCount, 1)) * 2 * Math.PI;
  const rx = nodeCount <= 4 ? 30 : 36;
  const ry = nodeCount <= 4 ? 28 : 34;
  const x = 50 + rx * Math.cos(angle);
  const y = 50 + ry * Math.sin(angle);
  return { x: Math.max(10, Math.min(90, x)), y: Math.max(12, Math.min(88, y)) };
};

export const toSvgPoint = (node: { x: number; y: number }, width: number, height: number): Point => ({
  x: (node.x / 100) * width,
  y: (node.y / 100) * height,
});

export const getArrowPoints = (tip: Point, angle: number) => {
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

export type EdgeGeometryOptions = {
  nodeRadius?: number;
  curveOffset?: number;
};

export const getEdgeGeometry = (
  from: Point,
  to: Point,
  options: EdgeGeometryOptions = {}
): EdgeGeometry | null => {
  const radius = options.nodeRadius ?? NODE_RADIUS;
  const curveOffset = options.curveOffset ?? 0;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= radius * 2) return null;

  const unit = { x: dx / distance, y: dy / distance };
  const normal = { x: -unit.y, y: unit.x };
  const start = {
    x: from.x + unit.x * radius,
    y: from.y + unit.y * radius,
  };
  const end = {
    x: to.x - unit.x * (radius + ARROW_GAP),
    y: to.y - unit.y * (radius + ARROW_GAP),
  };

  if (curveOffset !== 0) {
    const midX = (start.x + end.x) / 2 + normal.x * curveOffset;
    const midY = (start.y + end.y) / 2 + normal.y * curveOffset;
    const tangentAngle = Math.atan2(end.y - midY, end.x - midX);
    return {
      path: `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`,
      arrowPoints: getArrowPoints(end, tangentAngle),
      label: {
        x: 0.25 * start.x + 0.5 * midX + 0.25 * end.x,
        y: 0.25 * start.y + 0.5 * midY + 0.25 * end.y,
      },
    };
  }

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

export const getUndirectedEdgeGeometry = (
  from: Point,
  to: Point,
  options: EdgeGeometryOptions = {}
): Omit<EdgeGeometry, "arrowPoints"> | null => {
  const radius = options.nodeRadius ?? NODE_RADIUS;
  const curveOffset = options.curveOffset ?? 0;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= radius * 2) return null;

  const unit = { x: dx / distance, y: dy / distance };
  const normal = { x: -unit.y, y: unit.x };
  const start = {
    x: from.x + unit.x * radius,
    y: from.y + unit.y * radius,
  };
  const end = {
    x: to.x - unit.x * radius,
    y: to.y - unit.y * radius,
  };

  if (curveOffset !== 0) {
    const midX = (start.x + end.x) / 2 + normal.x * curveOffset;
    const midY = (start.y + end.y) / 2 + normal.y * curveOffset;
    return {
      path: `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`,
      label: {
        x: 0.25 * start.x + 0.5 * midX + 0.25 * end.x,
        y: 0.25 * start.y + 0.5 * midY + 0.25 * end.y,
      },
    };
  }

  return {
    path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
    label: {
      x: (start.x + end.x) / 2,
      y: (start.y + end.y) / 2,
    },
  };
};
