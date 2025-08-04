import React, { useState, useCallback, useRef } from 'react';
import {
  ReactFlowProvider,
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import { Workflow } from 'lucide-react';
import TaskPalette from './components/TaskPalette';
import WorkflowCanvas from './components/WorkflowCanvas';
import CodePreview from './components/CodePreview';
import { PredefinedTask } from './types/workflow';
import { generateWorkflowData } from './utils/codeGenerator';
import { predefinedTasks } from './data/predefinedTasks';

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

let nodeId = 1;

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [draggedTask, setDraggedTask] = useState<PredefinedTask | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge = {
        ...params,
        animated: true,
        style: { stroke: '#3B82F6', strokeWidth: 2 }
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onDragStart = useCallback((event: React.DragEvent, task: PredefinedTask) => {
    setDraggedTask(task);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!draggedTask || !canvasRef.current) return;

      const reactFlowBounds = canvasRef.current.getBoundingClientRect();
      const position = {
        x: event.clientX - reactFlowBounds.left - 100,
        y: event.clientY - reactFlowBounds.top - 50,
      };

      const newNode: Node = {
        id: `node_${nodeId++}`,
        type: 'customNode',
        position,
        data: {
          label: draggedTask.name,
          taskType: draggedTask.id,
          description: draggedTask.description,
          category: draggedTask.category,
          icon: draggedTask.icon,
        },
      };

      setNodes((nds) => nds.concat(newNode));
      setDraggedTask(null);
    },
    [draggedTask, setNodes]
  );

  const generatedCode = generateWorkflowData(nodes, edges);

  const downloadCode = useCallback(() => {
    const blob = new Blob([JSON.stringify(generatedCode)], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'celery_workflow.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [generatedCode]);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Workflow className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Celery Workflow Builder</h1>
          </div>
          <div className="text-sm text-gray-600">
            Visual workflow designer for Python Celery applications
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <ReactFlowProvider>
          <TaskPalette onDragStart={onDragStart} />
          
          <div ref={canvasRef} className="flex-1">
            <WorkflowCanvas
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
            />
          </div>
          
          <CodePreview 
            code={JSON.stringify(generatedCode,null,4)} 
            onDownload={downloadCode}
          />
        </ReactFlowProvider>
      </div>
    </div>
  );
}