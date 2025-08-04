import { Node, Edge } from '@xyflow/react';
import { predefinedTasks } from '../data/predefinedTasks';

export function generateCeleryCode(nodes: Node[], edges: Edge[]): string {
  if (nodes.length === 0) {
    return '';
  }

  const imports = `from celery import Celery
from celery import chain, chord, group

app = Celery('workflow_app')

# Task definitions`;

  const taskDefinitions = generateTaskDefinitions(nodes);
  const workflowCode = generateWorkflowCode(nodes, edges);

  return `${imports}

${taskDefinitions}

${workflowCode}`;
}

function generateTaskDefinitions(nodes: Node[]): string {
  const taskDefs = nodes.map(node => {
    const task = predefinedTasks.find(t => t.id === node.data?.taskType);
    if (!task) return '';

    const params = task.params ? 
      Object.keys(task.params).map(param => `${param}=None`).join(', ') : '';

    return `@app.task
def ${task.id}(${params}):
    """${task.description}"""
    # Implementation here
    pass`;
  });

  return taskDefs.join('\n\n');
}

function generateWorkflowCode(nodes: Node[], edges: Edge[]): string {
  if (nodes.length === 0) return '';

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
    return '# Workflow definition\nworkflow = None  # No root nodes found';
  }

  let workflowCode = '# Workflow definition\n';
  
  if (rootNodes.length === 1) {
    // Single root - could be a chain, chord, or complex structure
    const workflow = generateWorkflowStructure(rootNodes[0].id, children, parents, nodes);
    workflowCode += `workflow = ${workflow}`;
  } else {
    // Multiple roots - create a group
    const workflows = rootNodes.map(root => 
      generateWorkflowStructure(root.id, children, parents, nodes)
    );
    workflowCode += `workflow = group(${workflows.join(', ')})`;
  }

  workflowCode += `

# Execute workflow
if __name__ == '__main__':
    result = workflow.apply_async()
    print(f"Workflow started with ID: {result.id}")`;

  return workflowCode;
}

function generateWorkflowStructure(
  nodeId: string,
  children: Record<string, string[]>,
  parents: Record<string, string[]>,
  allNodes: Node[]
): string {
  const node = allNodes.find(n => n.id === nodeId);
  if (!node) return 'unknown_task.s()';

  const taskName = getTaskName(node);
  const nodeChildren = children[nodeId] || [];

  // Base case: leaf node
  if (nodeChildren.length === 0) {
    return `${taskName}.s()`;
  }

  // Single child: continue as chain
  if (nodeChildren.length === 1) {
    const childStructure = generateWorkflowStructure(nodeChildren[0], children, parents, allNodes);
    return `chain(${taskName}.s(), ${childStructure})`;
  }

  // Multiple children: determine if it's a chord or group
  const isChord = hasConvergingPaths(nodeChildren, children, parents, allNodes);
  
  if (isChord) {
    // Find the convergence point (callback)
    const convergencePoint = findConvergencePoint(nodeChildren, children, parents, allNodes);
    
    if (convergencePoint) {
      // Generate parallel tasks (header)
      const parallelTasks = nodeChildren.map(childId => {
        // For chord, we need to get the path from child to convergence point
        const pathToConvergence = getPathToConvergence(childId, convergencePoint, children, parents, allNodes);
        return pathToConvergence;
      });
      
      // Generate callback (what happens after convergence)
      const callbackStructure = generateWorkflowStructure(convergencePoint, children, parents, allNodes);
      
      return `chain(${taskName}.s(), chord([${parallelTasks.join(', ')}])(${callbackStructure}))`;
    }
  }

  // Default to group (parallel execution without convergence)
  const parallelTasks = nodeChildren.map(childId => 
    generateWorkflowStructure(childId, children, parents, allNodes)
  );
  
  return `chain(${taskName}.s(), group(${parallelTasks.join(', ')}))`;
}

function hasConvergingPaths(
  startNodes: string[],
  children: Record<string, string[]>,
  parents: Record<string, string[]>,
  allNodes: Node[]
): boolean {
  // Check if multiple paths from startNodes eventually converge to a single node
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
  
  // Find nodes that have multiple parents from our path nodes
  for (const nodeId of pathNodes) {
    const nodeParents = parents[nodeId] || [];
    const parentsInPath = nodeParents.filter(parentId => pathNodes.has(parentId));
    
    if (parentsInPath.length > 1) {
      return true; // Found convergence
    }
  }
  
  return false;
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

function getPathToConvergence(
  startNodeId: string,
  convergenceNodeId: string,
  children: Record<string, string[]>,
  parents: Record<string, string[]>,
  allNodes: Node[]
): string {
  // Generate the chain from start node to convergence point (excluding convergence)
  const path: string[] = [];
  const visited = new Set<string>();
  
  function buildPath(nodeId: string): boolean {
    if (visited.has(nodeId) || nodeId === convergenceNodeId) {
      return nodeId === convergenceNodeId;
    }
    
    visited.add(nodeId);
    const node = allNodes.find(n => n.id === nodeId);
    if (!node) return false;
    
    path.push(`${getTaskName(node)}.s()`);
    
    const nodeChildren = children[nodeId] || [];
    
    // If this node leads to convergence, we're done
    if (nodeChildren.includes(convergenceNodeId)) {
      return true;
    }
    
    // Try each child path
    for (const childId of nodeChildren) {
      if (buildPath(childId)) {
        return true;
      }
    }
    
    // This path doesn't lead to convergence, backtrack
    path.pop();
    return false;
  }
  
  buildPath(startNodeId);
  
  if (path.length === 0) {
    const node = allNodes.find(n => n.id === startNodeId);
    return node ? `${getTaskName(node)}.s()` : 'unknown_task.s()';
  }
  
  if (path.length === 1) {
    return path[0];
  }
  
  return `chain(${path.join(', ')})`;
}

function getTaskName(node: Node): string {
  const task = predefinedTasks.find(t => t.id === node.data?.taskType);
  return task?.id || 'unknown_task';
}