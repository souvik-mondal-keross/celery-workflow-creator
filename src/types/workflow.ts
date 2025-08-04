export interface TaskNode {
  id: string;
  type: 'task';
  position: { x: number; y: number };
  data: {
    label: string;
    taskType: string;
    description: string;
    params?: Record<string, any>;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: 'chain' | 'chord' | 'group';
  animated?: boolean;
}

export interface PredefinedTask {
  id: string;
  name: string;
  description: string;
  category: 'data' | 'file' | 'api' | 'database' | 'ml';
  icon: string;
  params?: Record<string, any>;
}