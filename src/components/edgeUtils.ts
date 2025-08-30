import { Position, InternalNode } from '@xyflow/react';

// Calculate the edge path parameters for floating edges
export function getEdgeParams(source: InternalNode, target: InternalNode): {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  sourcePos: Position;
  targetPos: Position;
} {
  const sourceIntersectionPoint = getNodeIntersection(source, target);
  const targetIntersectionPoint = getNodeIntersection(target, source);

  const sourcePos = getEdgePosition(source, sourceIntersectionPoint);
  const targetPos = getEdgePosition(target, targetIntersectionPoint);

  return {
    sx: sourceIntersectionPoint.x,
    sy: sourceIntersectionPoint.y,
    tx: targetIntersectionPoint.x,
    ty: targetIntersectionPoint.y,
    sourcePos,
    targetPos,
  };
}

// Get the position of the edge based on the intersection point
export function getEdgePosition(node: InternalNode, intersectionPoint: { x: number; y: number }) {
  const n = { ...node.internals.positionAbsolute, ...node };
  const nx = Math.round(n.x!);
  const ny = Math.round(n.y!);
  const px = Math.round(intersectionPoint.x);
  const py = Math.round(intersectionPoint.y);

  if (px <= nx + 1) {
    return Position.Left;
  }
  if (px >= nx + (node.measured?.width ?? 0) - 1) {
    return Position.Right;
  }
  if (py <= ny + 1) {
    return Position.Top;
  }
  if (py >= ny + (node.measured?.height ?? 0) - 1) {
    return Position.Bottom;
  }

  return Position.Top;
}

// Get the intersection point between the node and the line to another node
export function getNodeIntersection(intersectionNode: InternalNode, targetNode: InternalNode) {
  const {
    measured: nodeMeasured,
    internals: { positionAbsolute: nodePosition },
  } = intersectionNode;
  const targetPosition = targetNode.internals.positionAbsolute;

  const nodeWidth = nodeMeasured?.width ?? 0;
  const nodeHeight = nodeMeasured?.height ?? 0;

  const w = nodeWidth / 2;
  const h = nodeHeight / 2;

  const x2 = nodePosition!.x + w;
  const y2 = nodePosition!.y + h;
  const x1 = targetPosition!.x + (targetNode.measured?.width ?? 0) / 2;
  const y1 = targetPosition!.y + (targetNode.measured?.height ?? 0) / 2;

  const xx1 = (x1 - x2) / (2 * w) - (y1 - y2) / (2 * h);
  const yy1 = (x1 - x2) / (2 * w) + (y1 - y2) / (2 * h);
  const a = 1 / (Math.abs(xx1) + Math.abs(yy1));
  const xx3 = a * xx1;
  const yy3 = a * yy1;
  const x = w * (xx3 + yy3) + x2;
  const y = h * (-xx3 + yy3) + y2;

  return { x, y };
} 