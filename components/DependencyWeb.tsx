"use client";

import React, { useState, useCallback } from 'react';
import ReactFlow, {
  useNodesState,
  useEdgesState,
  addEdge,
  Controls,
  Background,
  Connection,
  Edge,
} from 'reactflow';

const initialNodes = [
  { id: '1', position: { x: 250, y: 5 }, data: { label: 'Frontend (Next.js)' }, type: 'input' },
  { id: '2', position: { x: 100, y: 100 }, data: { label: 'API Layer (Next.js)' } },
  { id: '3', position: { x: 400, y: 100 }, data: { label: 'Gemini API' } },
  { id: '4', position: { x: 250, y: 200 }, data: { label: 'Database (PostgreSQL)' }, type: 'output' },
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e1-3', source: '1', target: '3', animated: true },
  { id: 'e2-4', source: '2', target: '4', animated: true },
];

let nodeId = 5;

export function DependencyWeb() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addFeature = useCallback(() => {
    const newNodeId = `node-${nodeId++}`;
    const newNode = {
      id: newNodeId,
      position: {
        x: Math.random() * 400,
        y: Math.random() * 300,
      },
      data: { label: `New Feature ${nodeId - 5}` },
    };
    setNodes((nds) => nds.concat(newNode));

    const randomTargetId = Math.floor(Math.random() * (nodeId - 2)) + 1 + '';
    const newEdge = {
        id: `e-${newNodeId}-${randomTargetId}`,
        source: newNodeId,
        target: randomTargetId,
        animated: true,
    }
    setEdges((eds) => eds.concat(newEdge));

  }, [setNodes, setEdges]);

  return (
    <div className="w-full h-[400px] bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4 relative">
        <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
        >
            <Background />
            <Controls />
        </ReactFlow>
        <button onClick={addFeature} className='absolute bottom-4 right-4 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm dark:bg-slate-50 dark:text-slate-900'>
            Add Feature
        </button>
    </div>
  );
}
