import { v4 as uuidv4 } from 'uuid';
import type { TaskflowState, Task } from '../state.js';
import { loadTasks, saveTasks, getNextId } from '../../storage/tasks.js';

// ─────────────────────────────────────────────────────────────
// LOAD TASKS NODE
// ─────────────────────────────────────────────────────────────

export function loadTasksNode(state: TaskflowState): Partial<TaskflowState> {
  const tasks = loadTasks();
  return { tasks };
}

// ─────────────────────────────────────────────────────────────
// ADD TASK NODE
// ─────────────────────────────────────────────────────────────

export function addTaskNode(state: TaskflowState): Partial<TaskflowState> {
  const { input, tags, tasks } = state;
  
  if (!input.trim()) {
    return {
      error: 'Task title cannot be empty',
      response: 'Please provide a task title',
    };
  }
  
  const newTask: Task = {
    id: getNextId(tasks),
    title: input.trim(),
    status: 'pending',
    tags: tags,
    createdAt: new Date().toISOString(),
  };
  
  const updatedTasks = [...tasks, newTask];
  saveTasks(updatedTasks);
  
  return {
    tasks: updatedTasks,
    currentTask: newTask,
    response: `Added task #${newTask.id}: ${newTask.title}`,
  };
}

// ─────────────────────────────────────────────────────────────
// LIST TASKS NODE
// ─────────────────────────────────────────────────────────────

export function listTasksNode(state: TaskflowState): Partial<TaskflowState> {
  const { tasks, tags } = state;
  
  let filtered = tasks;
  
  // Filter by tag if provided
  if (tags.length > 0) {
    filtered = tasks.filter(task =>
      tags.some(tag => task.tags.includes(tag))
    );
  }
  
  // Return structured data - let CLI handle display formatting
  // This keeps presentation logic out of the graph
  return {
    filteredTasks: filtered,
    response: filtered.length === 0 ? 'NO_TASKS' : 'TASKS_READY',
  };
}

// ─────────────────────────────────────────────────────────────
// COMPLETE TASK NODE
// ─────────────────────────────────────────────────────────────

export function completeTaskNode(state: TaskflowState): Partial<TaskflowState> {
  const { taskId, tasks } = state;
  
  if (!taskId) {
    return {
      error: 'No task ID provided',
      response: 'Please specify a task ID to complete',
    };
  }
  
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) {
    return {
      error: `Task #${taskId} not found`,
      response: `Task #${taskId} not found`,
    };
  }
  
  const task = tasks[taskIndex];
  
  if (task.status === 'completed') {
    return {
      currentTask: task,
      response: `Task #${taskId} is already completed`,
    };
  }
  
  const updatedTask: Task = {
    ...task,
    status: 'completed',
    completedAt: new Date().toISOString(),
  };
  
  const updatedTasks = [...tasks];
  updatedTasks[taskIndex] = updatedTask;
  saveTasks(updatedTasks);
  
  return {
    tasks: updatedTasks,
    currentTask: updatedTask,
    response: `Completed: ${updatedTask.title}`,
  };
}

// ─────────────────────────────────────────────────────────────
// DELETE TASK NODE
// ─────────────────────────────────────────────────────────────

export function deleteTaskNode(state: TaskflowState): Partial<TaskflowState> {
  const { taskId, tasks } = state;
  
  if (!taskId) {
    return {
      error: 'No task ID provided',
      response: 'Please specify a task ID to delete',
    };
  }
  
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) {
    return {
      error: `Task #${taskId} not found`,
      response: `Task #${taskId} not found`,
    };
  }
  
  const deletedTask = tasks[taskIndex];
  const updatedTasks = tasks.filter(t => t.id !== taskId);
  saveTasks(updatedTasks);
  
  return {
    tasks: updatedTasks,
    currentTask: deletedTask,
    response: `Deleted: ${deletedTask.title}`,
  };
}