import React from 'react';
import { getBezierPath, useInternalNode, BaseEdge, EdgeProps } from '@xyflow/react';
import { getEdgeParams } from './edgeUtils';

export const FloatingEdge: React.FC<EdgeProps> = ({ id, source, target, markerEnd, style }) => {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

  if (!sourceNode || !targetNode) {
    return null;
  }

  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(
    sourceNode,
    targetNode,
  );

  // Edge curvature parameter - set to 0 for straight lines
  const EDGE_CURVATURE = 0; // Change this value to add curvature: 0 = straight, 0.5 = moderate, 1.0 = maximum
  
  let edgePath;
  
  if (EDGE_CURVATURE === 0) {
    // Create straight line path
    edgePath = `M ${sx} ${sy} L ${tx} ${ty}`;
  } else {
    // Use curved path with specified curvature
    const [bezierPath] = getBezierPath({
      sourceX: sx,
      sourceY: sy,
      sourcePosition: sourcePos,
      targetPosition: targetPos,
      targetX: tx,
      targetY: ty,
      curvature: EDGE_CURVATURE,
    });
    edgePath = bezierPath;
  }

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerEnd={markerEnd}
      style={{
        ...style,
        strokeWidth: 2,
        stroke: style?.stroke || '#64748b',
      }}
    />
  );
};

FloatingEdge.displayName = 'FloatingEdge';