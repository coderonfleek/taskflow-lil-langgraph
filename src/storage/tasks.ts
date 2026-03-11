import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to tasks.json in the data folder
const DATA_PATH = path.join(__dirname, '../../data/tasks.json');

// Task interface
export interface Task {
  id: string;
  title: string;
  status: 'pending' | 'completed';
  tags: string[];
  priority?: 'high' | 'medium' | 'low';
  createdAt: string;
  completedAt?: string;
}

/**
 * Load all tasks from the JSON file
 */
export function loadTasks(): Task[] {
  try {
    if (!fs.existsSync(DATA_PATH)) {
      return [];
    }
    const data = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading tasks:', error);
    return [];
  }
}

/**
 * Save all tasks to the JSON file
 */
export function saveTasks(tasks: Task[]): void {
  try {
    // Ensure data directory exists
    const dir = path.dirname(DATA_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_PATH, JSON.stringify(tasks, null, 2));
  } catch (error) {
    console.error('Error saving tasks:', error);
  }
}

/**
 * Generate the next task ID
 */
export function getNextId(tasks: Task[]): string {
  if (tasks.length === 0) return '1';
  const maxId = Math.max(...tasks.map(t => parseInt(t.id, 10)));
  return String(maxId + 1);
}