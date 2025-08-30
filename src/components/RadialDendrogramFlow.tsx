'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  MarkerType,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import * as d3 from 'd3';
import '@xyflow/react/dist/style.css';

import { CustomNode, CustomNodeData } from '@/components/CustomNode';
import { FloatingEdge } from '@/components/FloatingEdge';
import { NodeInfoPopup } from '@/components/NodeInfoPopup';
import skillTreeData from '../../public/skill-tree.json';

// Custom node types
const nodeTypes = {
  custom: CustomNode,
};

// Custom edge types
const edgeTypes = {
  floating: FloatingEdge,
};

interface SkillNode {
  id: string;
  name: string;
  category: string;
  difficulty: { $numberInt: string };
  parent_node: string | null;
  prerequisites: string[];
}

interface Level {
  level: { $numberInt: string };
  skills: SkillNode[];
}

interface SkillTreeData {
  topic: string;
  levels: Level[];
}

interface HierarchyNode {
  id: string;
  name: string;
  category: string;
  level: number;
  difficulty?: number;
  parent_node?: string | null;
  prerequisites?: string[];
  children?: HierarchyNode[];
}

function RadialDendrogramFlowInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<CustomNodeData | null>(null);
  const [skillMap, setSkillMap] = useState<Map<string, { name: string; id: string }>>(new Map());
  const { fitView, setCenter, getZoom } = useReactFlow();

  // Handle node click - using refs to avoid circular dependency
  const nodesRef = React.useRef<Node[]>([]);
  const setCenterRef = React.useRef(setCenter);
  const getZoomRef = React.useRef(getZoom);
  
  React.useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);
  
  React.useEffect(() => {
    setCenterRef.current = setCenter;
    getZoomRef.current = getZoom;
  }, [setCenter, getZoom]);

  const handleNodeClick = React.useCallback((nodeData: CustomNodeData) => {
    setSelectedNode(nodeData);
    
    // Find the node position and center the view on it
    const clickedNode = nodesRef.current.find(n => n.id === nodeData.skillId);
    if (clickedNode) {
      const zoom = getZoomRef.current();
      const x = clickedNode.position.x;
      const y = clickedNode.position.y;
      
      // Center the view on the clicked node with animation
      setCenterRef.current(x, y, { zoom: Math.max(zoom, 0.8), duration: 800 });
    }
  }, []); // Empty dependency array - function never changes

  // Build hierarchy from the skill tree data
  const { hierarchyData, skillsForLookup } = useMemo(() => {
    const data = skillTreeData as SkillTreeData;
    
    // Create a map of all skills for lookup
    const skillsForLookup = new Map<string, { name: string; id: string }>();
    const skillMap = new Map<string, SkillNode & { level: number }>();
    data.levels.forEach((level) => {
      const levelNum = parseInt(level.level.$numberInt);
      level.skills.forEach((skill) => {
        skillMap.set(skill.id, { ...skill, level: levelNum });
        skillsForLookup.set(skill.id, { name: skill.name, id: skill.id });
      });
    });

    // Build the hierarchy
    const root: HierarchyNode = {
      id: 'root',
      name: data.topic,
      category: 'Root',
      level: 0,
      children: [],
    };

    // Create a map to store nodes by their ID
    const nodeMap = new Map<string, HierarchyNode>();
    nodeMap.set('root', root);

    // First, create all nodes
    skillMap.forEach((skill, id) => {
      const node: HierarchyNode = {
        id: skill.id,
        name: skill.name,
        category: skill.category,
        level: skill.level,
        difficulty: parseInt(skill.difficulty.$numberInt),
        parent_node: skill.parent_node,
        prerequisites: skill.prerequisites,
        children: [],
      };
      nodeMap.set(id, node);
    });

    // Then, build the tree structure
    skillMap.forEach((skill) => {
      const node = nodeMap.get(skill.id)!;
      if (skill.parent_node === null) {
        // Level 1 skills connect to root
        root.children!.push(node);
      } else if (nodeMap.has(skill.parent_node)) {
        // Other skills connect to their parent
        const parent = nodeMap.get(skill.parent_node)!;
        if (!parent.children) parent.children = [];
        parent.children.push(node);
      }
    });

    return { hierarchyData: root, skillsForLookup };
  }, []); // Empty dependency - data structure doesn't change
  
  // Update skill map when it changes
  React.useEffect(() => {
    setSkillMap(skillsForLookup);
  }, [skillsForLookup]);

  useEffect(() => {
    // Calculate radial layout using D3
    const width = 5000;
    const height = 5000;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 800; // Balanced radius to prevent overlap

    // Create D3 hierarchy
    const hierarchy = d3.hierarchy(hierarchyData);
    
    // Count nodes at each depth level for better spacing
    const depthCounts = new Map<number, number>();
    hierarchy.descendants().forEach(node => {
      const depth = node.depth;
      depthCounts.set(depth, (depthCounts.get(depth) || 0) + 1);
    });

    const cluster = d3.cluster<HierarchyNode>()
      .size([2 * Math.PI, radius])
      .separation((a, b) => {
        // Increase separation for nodes at the same level
        if (a.parent === b.parent) {
          // More separation for nodes at deeper levels (more nodes)
          const depth = a.depth;
          const nodeCount = depthCounts.get(depth) || 1;
          // Much more aggressive spacing for larger node counts
          const baseSeparation = nodeCount > 30 ? 6 : 
                                 nodeCount > 20 ? 5 : 
                                 nodeCount > 10 ? 4 : 3;
          return baseSeparation / Math.max(a.depth * 0.8, 1);
        }
        return 5 / Math.max(a.depth * 0.8, 1);
      });

    // Apply cluster layout
    const root = cluster(hierarchy);

    // Convert to React Flow nodes
    const flowNodes: Node[] = [];
    const flowEdges: Edge[] = [];

    root.descendants().forEach((node) => {
      const angle = node.x - Math.PI / 2; // Rotate to start from top
      
      // Adjust radial distance to provide more space between levels
      // Balanced spacing to prevent overlap with moderate edge length
      const levelMultiplier = 1 + (node.depth * 0.1); // Balanced for no overlap
      const radialDistance = node.depth === 0 ? 0 : node.y * levelMultiplier;
      
      // Convert polar to Cartesian coordinates
      const x = centerX + Math.cos(angle) * radialDistance;
      const y = centerY + Math.sin(angle) * radialDistance;

      // Determine node color based on category
      const categoryColors: { [key: string]: string } = {
        'Root': '#6366f1',
        'Programming': '#8b5cf6',
        'CS Fundamentals': '#ec4899',
        'Systems': '#ef4444',
        'Tooling': '#f59e0b',
        'Web Development': '#10b981',
        'Databases': '#14b8a6',
        'Testing & Quality': '#06b6d4',
        'Security': '#3b82f6',
        'Project & Process': '#6366f1',
        'DevOps & Cloud': '#8b5cf6',
        'Performance & Reliability': '#a855f7',
        'Software Design & Architecture': '#d946ef',
      };

      const color = categoryColors[node.data.category] || '#64748b';

      flowNodes.push({
        id: node.data.id,
        type: 'custom',
        position: { x, y },
        data: {
          label: node.data.name,
          category: node.data.category,
          level: node.data.level,
          color,
          isRoot: node.data.id === 'root',
          difficulty: node.data.difficulty,
          prerequisites: node.data.prerequisites,
          parent: node.data.parent_node,
          onNodeClick: handleNodeClick,
        },
      });

      // Create edges for parent-child relationships
      if (node.parent) {
        flowEdges.push({
          id: `${node.parent.data.id}-${node.data.id}`,
          source: node.parent.data.id,
          target: node.data.id,
          type: 'floating',
          style: {
            stroke: '#64748b',
            strokeWidth: 2,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#64748b',
          },
        });
      }
    });

    setNodes(flowNodes);
    setEdges(flowEdges);
    setIsLoading(false);
  }, [hierarchyData, setNodes, setEdges, handleNodeClick]);

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-xl">Loading skill tree...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{
          padding: 0.2,
          includeHiddenNodes: false,
        }}
        minZoom={0.03}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.28 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={40} 
          size={2}
          color="var(--text-muted)" 
        />
        <Controls 
          showInteractive={false} 
          position="bottom-right"
          style={{
            bottom: '1rem',
            right: 'calc(1rem + 220px)', // Position to the left of MiniMap with margin
            zIndex: 10,
          }}
        />
        <MiniMap
          nodeColor={(node) => (node.data as any)?.color || '#64748b'}
          nodeStrokeWidth={3}
          nodeStrokeColor="var(--text-primary)"
          pannable
          zoomable
          position="bottom-right"
          style={{  
            bottom: '1rem',
            right: '1rem',
            boxShadow: '0 0 10px 0 rgba(0, 0, 0, 0.1)',
            zIndex: 10,
          }}
        />
      </ReactFlow>
      <NodeInfoPopup 
        nodeData={selectedNode} 
        onClose={() => setSelectedNode(null)} 
        allSkills={skillMap}
      />
    </div>
  );
}

// Export wrapper with ReactFlowProvider
export function RadialDendrogramFlow() {
  return (
    <ReactFlowProvider>
      <RadialDendrogramFlowInner />
    </ReactFlowProvider>
  );
}
