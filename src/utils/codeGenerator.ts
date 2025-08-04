import { Node, Edge } from '@xyflow/react';
import { predefinedTasks } from '../data/predefinedTasks';

interface TaskNode {
  type: 'task';
  name: string;
  params?: Record<string, any>;
}

interface ChainNode {
  type: 'chain';
  tasks: WorkflowNode[];
}

interface GroupNode {
  type: 'group';
  tasks: WorkflowNode[];
}

interface ChordNode {
  type: 'chord';
  header: WorkflowNode[];
  callback: WorkflowNode;
}

type WorkflowNode = TaskNode | ChainNode | GroupNode | ChordNode;

interface WorkflowData {
  tasks: Array<{
    id: string;
    description: string;
    params?: string[];
  }>;
  workflow: WorkflowNode | null;
}

export function generateWorkflowData(nodes: Node[], edges: Edge[]): WorkflowData {
  if (nodes.length === 0) {
    return {
      tasks: [],
      workflow: null
    };
  }

  const tasks = generateTaskMetadata(nodes);
  const workflow = buildWorkflowStructure(nodes, edges);

  return {
    tasks,
    workflow
  };
}

function generateTaskMetadata(nodes: Node[]): WorkflowData['tasks'] {
  const uniqueTasks = new Map<string, any>();
  
  nodes.forEach(node => {
    const task = predefinedTasks.find(t => t.id === node.data?.taskType);
    if (task && !uniqueTasks.has(task.id)) {
      uniqueTasks.set(task.id, {
        id: task.id,
        description: task.description,
        params: task.params ? Object.keys(task.params) : []
      });
    }
  });

  return Array.from(uniqueTasks.values());
}

function buildWorkflowStructure(nodes: Node[], edges: Edge[]): WorkflowNode | null {
  if (nodes.length === 0) return null;

  // Build adjacency lists
  const children: Record<string, string[]> = {};
  const parents: Record<string, string[]> = {};
  
  nodes.forEach(node => {
    children[node.id] = [];
    parents[node.id] = [];
  });

  edges.forEach(edge => {
    children[edge.source].push(edge.target);
    parents[edge.target].push(edge.source);
  });

  // Find root nodes (no incoming edges)
  const rootNodes = nodes.filter(node => parents[node.id].length === 0);
  
  if (rootNodes.length === 0) {
    return null;
  }

  if (rootNodes.length === 1) {
    // Single root
    return buildNodeStructure(rootNodes[0].id, children, parents, nodes);
  } else {
    // Multiple roots - create a group
    const workflows = rootNodes.map(root => 
      buildNodeStructure(root.id, children, parents, nodes)
    ).filter(w => w !== null) as WorkflowNode[];
    
    return {
      type: 'group',
      tasks: workflows
    };
  }
}

function buildNodeStructure(
  nodeId: string,
  children: Record<string, string[]>,
  parents: Record<string, string[]>,
  allNodes: Node[]
): WorkflowNode | null {
  const node = allNodes.find(n => n.id === nodeId);
  if (!node) return null;

  const taskName = getTaskName(node);
  const taskNode: TaskNode = {
    type: 'task',
    name: taskName
  };

  // Add params if present
  const taskDef = predefinedTasks.find(t => t.id === node.data?.taskType);
  if (taskDef?.params && node.data?.params) {
    taskNode.params = node.data.params;
  }

  const nodeChildren = children[nodeId] || [];

  // Base case: leaf node
  if (nodeChildren.length === 0) {
    return taskNode;
  }

  // Single child: create chain
  if (nodeChildren.length === 1) {
    const childStructure = buildNodeStructure(nodeChildren[0], children, parents, allNodes);
    if (!childStructure) return taskNode;
    
    return {
      type: 'chain',
      tasks: [taskNode, childStructure]
    };
  }

  // Multiple children: determine if it's a chord or group
  const convergencePoint = findConvergencePoint(nodeChildren, children, parents, allNodes);
  
  if (convergencePoint) {
    // It's a chord pattern
    const parallelTasks: WorkflowNode[] = [];
    
    for (const childId of nodeChildren) {
      const pathToConvergence = buildPathToConvergence(childId, convergencePoint, children, parents, allNodes);
      if (pathToConvergence) {
        parallelTasks.push(pathToConvergence);
      }
    }
    
    const callbackStructure = buildNodeStructure(convergencePoint, children, parents, allNodes);
    
    if (parallelTasks.length > 0 && callbackStructure) {
      const chordNode: ChordNode = {
        type: 'chord',
        header: parallelTasks,
        callback: callbackStructure
      };
      
      return {
        type: 'chain',
        tasks: [taskNode, chordNode]
      };
    }
  }

  // Default to group (parallel execution without convergence)
  const parallelTasks = nodeChildren
    .map(childId => buildNodeStructure(childId, children, parents, allNodes))
    .filter(t => t !== null) as WorkflowNode[];
  
  if (parallelTasks.length > 0) {
    return {
      type: 'chain',
      tasks: [taskNode, { type: 'group', tasks: parallelTasks }]
    };
  }
  
  return taskNode;
}

function findConvergencePoint(
  startNodes: string[],
  children: Record<string, string[]>,
  parents: Record<string, string[]>,
  allNodes: Node[]
): string | null {
  const visited = new Set<string>();
  const pathNodes = new Set<string>();
  
  // Collect all nodes reachable from start nodes
  function collectReachableNodes(nodeId: string) {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    pathNodes.add(nodeId);
    
    const nodeChildren = children[nodeId] || [];
    nodeChildren.forEach(childId => collectReachableNodes(childId));
  }
  
  startNodes.forEach(nodeId => collectReachableNodes(nodeId));
  
  // Find the first node that has multiple parents from our path nodes
  for (const nodeId of pathNodes) {
    const nodeParents = parents[nodeId] || [];
    const parentsInPath = nodeParents.filter(parentId => pathNodes.has(parentId));
    
    if (parentsInPath.length > 1) {
      return nodeId; // Found convergence point
    }
  }
  
  return null;
}

function buildPathToConvergence(
  startNodeId: string,
  convergenceNodeId: string,
  children: Record<string, string[]>,
  parents: Record<string, string[]>,
  allNodes: Node[]
): WorkflowNode | null {
  if (startNodeId === convergenceNodeId) return null;
  
  const node = allNodes.find(n => n.id === startNodeId);
  if (!node) return null;
  
  const taskNode: TaskNode = {
    type: 'task',
    name: getTaskName(node)
  };
  
  // Add params if present
  const taskDef = predefinedTasks.find(t => t.id === node.data?.taskType);
  if (taskDef?.params && node.data?.params) {
    taskNode.params = node.data.params;
  }
  
  const nodeChildren = children[startNodeId] || [];
  
  // If this node directly connects to convergence, return just this task
  if (nodeChildren.includes(convergenceNodeId)) {
    return taskNode;
  }
  
  // Find which child leads to convergence
  for (const childId of nodeChildren) {
    if (canReachNode(childId, convergenceNodeId, children)) {
      const childPath = buildPathToConvergence(childId, convergenceNodeId, children, parents, allNodes);
      if (childPath) {
        return {
          type: 'chain',
          tasks: [taskNode, childPath]
        };
      }
    }
  }
  
  return taskNode;
}

function canReachNode(
  fromNode: string,
  toNode: string,
  children: Record<string, string[]>
): boolean {
  if (fromNode === toNode) return true;
  
  const visited = new Set<string>();
  const queue = [fromNode];
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    
    if (current === toNode) return true;
    
    const nodeChildren = children[current] || [];
    queue.push(...nodeChildren);
  }
  
  return false;
}

function getTaskName(node: Node): string {
  const task = predefinedTasks.find(t => t.id === node.data?.taskType);
  return task?.id || 'unknown_task';
}