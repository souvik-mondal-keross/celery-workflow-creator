import React from 'react';
import { predefinedTasks } from '../data/predefinedTasks';
import { PredefinedTask } from '../types/workflow';

interface TaskPaletteProps {
  onDragStart: (event: React.DragEvent, task: PredefinedTask) => void;
}

const categoryColors = {
  data: 'bg-blue-100 border-blue-300 text-blue-800',
  file: 'bg-green-100 border-green-300 text-green-800',
  api: 'bg-purple-100 border-purple-300 text-purple-800',
  database: 'bg-orange-100 border-orange-300 text-orange-800',
  ml: 'bg-pink-100 border-pink-300 text-pink-800'
};

const categoryNames = {
  data: 'Data Processing',
  file: 'File Operations',
  api: 'API Operations',
  database: 'Database',
  ml: 'Machine Learning'
};

export default function TaskPalette({ onDragStart }: TaskPaletteProps) {
  const groupedTasks = predefinedTasks.reduce((acc, task) => {
    if (!acc[task.category]) {
      acc[task.category] = [];
    }
    acc[task.category].push(task);
    return acc;
  }, {} as Record<string, PredefinedTask[]>);

  return (
    <div className="w-80 h-full bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Task Palette</h2>
        <p className="text-sm text-gray-600 mt-1">Drag tasks to the canvas</p>
      </div>
      
      <div className="p-4 space-y-6">
        {Object.entries(groupedTasks).map(([category, tasks]) => (
          <div key={category}>
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              {categoryNames[category as keyof typeof categoryNames]}
            </h3>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(event) => onDragStart(event, task)}
                  className={`
                    p-3 rounded-lg border-2 border-dashed cursor-move transition-all duration-200
                    hover:shadow-md hover:scale-105 active:scale-95
                    ${categoryColors[task.category]}
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{task.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.name}</p>
                      <p className="text-xs opacity-75 truncate">{task.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}