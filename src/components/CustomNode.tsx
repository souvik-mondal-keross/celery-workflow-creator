import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

interface CustomNodeData {
  label: string;
  taskType: string;
  description: string;
  category: string;
  icon: string;
}

const categoryColors = {
  data: 'bg-blue-50 border-blue-300 text-blue-800',
  file: 'bg-green-50 border-green-300 text-green-800',
  api: 'bg-purple-50 border-purple-300 text-purple-800',
  database: 'bg-orange-50 border-orange-300 text-orange-800',
  ml: 'bg-pink-50 border-pink-300 text-pink-800'
};

export default function CustomNode({ data, selected }: NodeProps<CustomNodeData>) {
  const colorClass = categoryColors[data.category as keyof typeof categoryColors] || 'bg-gray-50 border-gray-300 text-gray-800';
  
  return (
    <div className={`
      px-4 py-3 rounded-lg border-2 min-w-[200px] transition-all duration-200
      ${colorClass}
      ${selected ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
      hover:shadow-lg
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-gray-400 border-2 border-white"
      />
      
      <div className="flex items-center space-x-3">
        <span className="text-xl">{data.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{data.label}</p>
          <p className="text-xs opacity-75 truncate">{data.description}</p>
        </div>
      </div>
      
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 bg-gray-400 border-2 border-white"
      />
    </div>
  );
}