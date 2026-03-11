import { StateGraph, START, END } from '@langchain/langgraph';
import { TaskflowStateSchema, type TaskflowState, type Intent } from './state.js';
import {
  loadTasksNode,
  addTaskNode,
  listTasksNode,
  completeTaskNode,
  deleteTaskNode,
} from './nodes/taskManager.js';
import { prioritizeNode, suggestNode } from './nodes/aiActions.js';
import { responderNode } from './nodes/responder.js';

// ─────────────────────────────────────────────────────────────
// ROUTER FUNCTION
// ─────────────────────────────────────────────────────────────

function routeByIntent(state: TaskflowState): string {
  switch (state.intent) {
    case 'add':
      return 'addTask';
    case 'list':
      return 'listTasks';
    case 'complete':
      return 'completeTask';
    case 'delete':
      return 'deleteTask';
    case 'prioritize':
      return 'prioritize';
    case 'suggest':
      return 'suggest';
    default:
      return 'responder';
  }
}

// ─────────────────────────────────────────────────────────────
// CREATE GRAPH
// ─────────────────────────────────────────────────────────────

export function createTaskflowGraph() {
  // Create the graph with Zod schema
  const graph = new StateGraph<TaskflowState>({
    stateSchema: TaskflowStateSchema,
  })
    // Add all nodes
    .addNode('loadTasks', loadTasksNode)
    .addNode('addTask', addTaskNode)
    .addNode('listTasks', listTasksNode)
    .addNode('completeTask', completeTaskNode)
    .addNode('deleteTask', deleteTaskNode)
    .addNode('prioritize', prioritizeNode)
    .addNode('suggest', suggestNode)
    .addNode('responder', responderNode)
    
    // Start by loading tasks
    .addEdge(START, 'loadTasks')
    
    // Route based on intent after loading tasks
    .addConditionalEdges('loadTasks', routeByIntent, [
      'addTask',
      'listTasks',
      'completeTask',
      'deleteTask',
      'prioritize',
      'suggest',
      'responder',
    ])
    
    // All action nodes go to responder
    .addEdge('addTask', 'responder')
    .addEdge('listTasks', 'responder')
    .addEdge('completeTask', 'responder')
    .addEdge('deleteTask', 'responder')
    .addEdge('prioritize', 'responder')
    .addEdge('suggest', 'responder')
    
    // Responder ends the graph
    .addEdge('responder', END);
  
  return graph.compile();
}