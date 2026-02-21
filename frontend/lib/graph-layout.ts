import { Task, GraphNode, GraphEdge, TaskGraph } from '@claude-code-desktop/types';
import dagre from 'dagre';

/**
 * Convert tasks to dagre graph format and calculate layout
 */
export function calculateGraphLayout(tasks: Task[]): TaskGraph {
  // Create a new directed graph
  const graph = new dagre.graphlib.Graph({
    multigraph: false,
    compound: false,
  });

  // Set graph properties for automatic layout
  graph.setGraph({
    rankdir: 'LR', // Left to right layout
    nodesep: 50,
    ranksep: 100,
    marginx: 20,
    marginy: 20,
  });

  // Set default node and edge attributes
  graph.setDefaultNodeLabel(() => ({}));
  graph.setDefaultEdgeLabel(() => ({}));

  // Create nodes from tasks
  tasks.forEach(task => {
    const nodeWidth = 200;
    const nodeHeight = 80;
    graph.setNode(task.id, {
      width: nodeWidth,
      height: nodeHeight,
      label: task.subject,
    });
  });

  // Create edges from task dependencies
  tasks.forEach(task => {
    if (task.dependsOn && task.dependsOn.length > 0) {
      task.dependsOn.forEach(depId => {
        // Edge from dependency to this task
        graph.setEdge(depId, task.id, { label: 'depends' });
      });
    }
  });

  // Run dagre layout algorithm
  dagre.layout(graph);

  // Extract positioned nodes
  const nodes: GraphNode[] = tasks.map(task => {
    const nodeData = graph.node(task.id);
    return {
      id: task.id,
      label: task.subject,
      status: task.status,
      progress: task.progress,
      assignee: task.assignee,
      x: nodeData.x,
      y: nodeData.y,
    };
  });

  // Extract edges
  const edges: GraphEdge[] = [];
  graph.edges().forEach(edgeData => {
    const edgeObj = graph.edge(edgeData);
    edges.push({
      source: edgeData.v,
      target: edgeData.w,
      type: edgeObj.label === 'depends' ? 'depends' : 'blocks',
    });
  });

  return { nodes, edges };
}

/**
 * Get node color based on status
 */
export function getNodeColor(status: Task['status']): string {
  switch (status) {
    case 'completed':
      return '#4CAF50'; // Green
    case 'in_progress':
      return '#FFEB3B'; // Yellow
    case 'blocked':
      return '#F44336'; // Red
    case 'pending':
    default:
      return '#888888'; // Gray
  }
}

/**
 * Get node text color (for contrast)
 */
export function getNodeTextColor(status: Task['status']): string {
  switch (status) {
    case 'completed':
    case 'blocked':
    case 'pending':
      return '#FFFFFF'; // White text
    case 'in_progress':
      return '#000000'; // Black text for yellow background
    default:
      return '#FFFFFF';
  }
}

/**
 * Find all connected nodes (both upstream and downstream dependencies)
 */
export function getConnectedNodes(
  nodeId: string,
  tasks: Task[]
): { upstream: string[]; downstream: string[] } {
  const upstream: Set<string> = new Set();
  const downstream: Set<string> = new Set();

  // Find all upstream dependencies (tasks this depends on)
  const findUpstream = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task?.dependsOn) {
      task.dependsOn.forEach(depId => {
        if (!upstream.has(depId)) {
          upstream.add(depId);
          findUpstream(depId);
        }
      });
    }
  };

  // Find all downstream dependents (tasks that depend on this)
  const findDownstream = (id: string) => {
    tasks.forEach(task => {
      if (task.dependsOn?.includes(id) && !downstream.has(task.id)) {
        downstream.add(task.id);
        findDownstream(task.id);
      }
    });
  };

  findUpstream(nodeId);
  findDownstream(nodeId);

  return {
    upstream: Array.from(upstream),
    downstream: Array.from(downstream),
  };
}

/**
 * Get the critical path (longest path through the graph)
 */
export function getCriticalPath(tasks: Task[]): string[] {
  // Find tasks with no dependencies (start nodes)
  const startNodes = tasks.filter(t => !t.dependsOn || t.dependsOn.length === 0);

  let longestPath: string[] = [];

  const dfs = (taskId: string, path: string[]): void => {
    const currentPath = [...path, taskId];
    const task = tasks.find(t => t.id === taskId);

    // Find all tasks that depend on this task
    const dependents = tasks.filter(t => t.dependsOn?.includes(taskId));

    if (dependents.length === 0) {
      // This is an end node
      if (currentPath.length > longestPath.length) {
        longestPath = currentPath;
      }
    } else {
      // Continue DFS
      dependents.forEach(dependent => {
        dfs(dependent.id, currentPath);
      });
    }
  };

  // Start DFS from all start nodes
  startNodes.forEach(startNode => {
    dfs(startNode.id, []);
  });

  return longestPath;
}

/**
 * Check if layout needs update (new tasks added or dependencies changed)
 */
export function layoutNeedsUpdate(
  currentGraph: TaskGraph,
  tasks: Task[]
): boolean {
  const currentNodeIds = new Set(currentGraph.nodes.map(n => n.id));
  const taskIds = new Set(tasks.map(t => t.id));

  // Check if node count changed
  if (currentNodeIds.size !== taskIds.size) {
    return true;
  }

  // Check if any task IDs are missing
  for (const taskId of taskIds) {
    if (!currentNodeIds.has(taskId)) {
      return true;
    }
  }

  // Check if dependencies changed
  for (const task of tasks) {
    const currentNode = currentGraph.nodes.find(n => n.id === task.id);
    if (!currentNode) {
      return true;
    }

    const currentEdges = currentGraph.edges.filter(
      e => e.source === task.id || e.target === task.id
    );

    const newEdgeCount = (task.dependsOn?.length || 0) +
      (tasks.filter(t => t.dependsOn?.includes(task.id)).length || 0);

    if (currentEdges.length !== newEdgeCount) {
      return true;
    }
  }

  return false;
}
