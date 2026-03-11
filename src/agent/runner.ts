import { createTaskflowGraph } from './graph.js';
import { createInitialState, type Intent, type TaskflowState } from './state.js';

// Create the graph once and reuse it
const graph = createTaskflowGraph();

// ─────────────────────────────────────────────────────────────
// RUNNER OPTIONS
// ─────────────────────────────────────────────────────────────

export interface RunOptions {
  intent: Intent;
  input?: string;
  taskId?: string;
  tags?: string[];
}

// ─────────────────────────────────────────────────────────────
// RUN THE AGENT
// ─────────────────────────────────────────────────────────────

export async function runAgent(options: RunOptions): Promise<TaskflowState> {
  const initialState = createInitialState({
    intent: options.intent,
    input: options.input || '',
    taskId: options.taskId,
    tags: options.tags || [],
  });
  
  const result = await graph.invoke(initialState);
  
  // Cast the result to our known state type
  return result as unknown as TaskflowState;
}

// ─────────────────────────────────────────────────────────────
// RUN WITH STREAMING (for AI responses)
// ─────────────────────────────────────────────────────────────

export async function runAgentWithStreaming(
  options: RunOptions,
  onToken: (token: string) => void
): Promise<TaskflowState> {
  const initialState = createInitialState({
    intent: options.intent,
    input: options.input || '',
    taskId: options.taskId,
    tags: options.tags || [],
  });
  
  // Use streamEvents for real-time output
  let finalState: TaskflowState = initialState;
  
  const stream = graph.streamEvents(initialState, {
    version: 'v2',
  });
  
  for await (const event of stream) {
    // Capture chat model tokens for streaming
    if (event.event === 'on_chat_model_stream') {
      const chunk = event.data.chunk;
      if (chunk.content) {
        onToken(chunk.content as string);
      }
    }
    
    // Capture final state
    if (event.event === 'on_chain_end' && event.name === 'LangGraph') {
      finalState = event.data.output as unknown as TaskflowState;
    }
  }
  
  return finalState;
}