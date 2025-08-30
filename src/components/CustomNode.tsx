import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

export interface CustomNodeData {
  label: string;
  category: string;
  level: number;
  color: string;
  isRoot?: boolean;
  difficulty?: number;
  prerequisites?: string[];
  parent?: string;
  skillId?: string;
  onNodeClick?: (nodeData: CustomNodeData) => void;
}

export const CustomNode = memo(({ data, selected, id }: NodeProps & { data: CustomNodeData; id: string }) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (data.onNodeClick) {
      data.onNodeClick({ ...data, skillId: id });
    }
  };

  const nodeSize = data.isRoot ? 160 : 140;
  const fontSize = data.isRoot ? '16px' : '14px';

  return (
    <div
      className="custom-node"
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: `${nodeSize}px`,
        height: `${nodeSize}px`,
        borderRadius: '50%',
        backgroundColor: data.color,
        border: `3px solid ${selected ? '#fff' : isHovered ? '#e2e8f0' : '#64748b'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: isHovered ? 'scale(1.1)' : 'scale(1)',
        boxShadow: isHovered 
          ? '0 10px 25px rgba(0, 0, 0, 0.3)' 
          : selected 
          ? '0 8px 20px rgba(0, 0, 0, 0.25)' 
          : '0 4px 10px rgba(0, 0, 0, 0.15)',
        position: 'relative',
      }}
    >
      {/* Invisible handles for edge connections - positioned around the circle */}
      <Handle
        type="source"
        position={Position.Top}
        id="top"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          top: -5,
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          right: -5,
        }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          bottom: -5,
        }}
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          left: -5,
        }}
      />
      
      {/* Target handles */}
      <Handle
        type="target"
        position={Position.Top}
        id="target-top"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          top: -5,
        }}
      />
      <Handle
        type="target"
        position={Position.Right}
        id="target-right"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          right: -5,
        }}
      />
      <Handle
        type="target"
        position={Position.Bottom}
        id="target-bottom"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          bottom: -5,
        }}
      />
      <Handle
        type="target"
        position={Position.Left}
        id="target-left"
        style={{
          background: 'transparent',
          border: 'none',
          width: 10,
          height: 10,
          left: -5,
        }}
      />

      <div
        style={{
          color: 'white',
          fontSize,
          fontWeight: '600',
          textAlign: 'center',
          textShadow: '0 1px 3px rgba(0, 0, 0, 0.6)',
          wordBreak: 'break-word',
          lineHeight: '1.3',
          maxWidth: '100%',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 4,
          WebkitBoxOrient: 'vertical',
        }}
      >
        {data.label}
      </div>

      {/* Level indicator */}
      {!data.isRoot && (
        <div
          style={{
            position: 'absolute',
            top: '-14px',
            right: '-14px',
            backgroundColor: '#1e293b',
            color: 'white',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 'bold',
            border: '3px solid white',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
          }}
        >
          L{data.level}
        </div>
      )}
    </div>
  );
});

CustomNode.displayName = 'CustomNode';

