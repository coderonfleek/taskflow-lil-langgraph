import { z } from 'zod';

// ─────────────────────────────────────────────────────────────
// TASK SCHEMA
// ─────────────────────────────────────────────────────────────

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(['pending', 'completed']),
  tags: z.array(z.string()),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  createdAt: z.string(),
  completedAt: z.string().optional(),
});

export type Task = z.infer<typeof TaskSchema>;

// ─────────────────────────────────────────────────────────────
// INTENT ENUM
// ─────────────────────────────────────────────────────────────

export const IntentSchema = z.enum([
  'add',
  'list',
  'complete',
  'delete',
  'prioritize',
  'suggest',
  'unknown',
]);

export type Intent = z.infer<typeof IntentSchema>;

// ─────────────────────────────────────────────────────────────
// AGENT STATE SCHEMA
// ─────────────────────────────────────────────────────────────

export const TaskflowStateSchema = z.object({
  // Input from CLI
  intent: IntentSchema,
  input: z.string().describe('Raw input from the user'),
  taskId: z.string().optional().describe('Task ID for complete/delete'),
  tags: z.array(z.string()).describe('Tags for filtering or adding'),
  
  // Task data
  tasks: z.array(TaskSchema).describe('All tasks from storage'),
  filteredTasks: z.array(TaskSchema).describe('Tasks after filtering'),
  currentTask: TaskSchema.optional().describe('Task being operated on'),
  
  // AI fields
  aiResponse: z.string().optional().describe('Response from AI nodes'),
  
  // Output
  response: z.string().describe('Final response to display'),
  error: z.string().optional().describe('Error message if something failed'),
});

export type TaskflowState = z.infer<typeof TaskflowStateSchema>;

// ─────────────────────────────────────────────────────────────
// DEFAULT STATE FACTORY
// ─────────────────────────────────────────────────────────────

export function createInitialState(overrides: Partial<TaskflowState> = {}): TaskflowState {
  return {
    intent: 'unknown',
    input: '',
    taskId: undefined,
    tags: [],
    tasks: [],
    filteredTasks: [],
    currentTask: undefined,
    aiResponse: undefined,
    response: '',
    error: undefined,
    ...overrides,
  };
}