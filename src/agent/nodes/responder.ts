import type { TaskflowState } from '../state.js';

// ─────────────────────────────────────────────────────────────
// RESPONDER NODE
// ─────────────────────────────────────────────────────────────

export function responderNode(state: TaskflowState): Partial<TaskflowState> {
  // If there's an error, make sure it's reflected in the response
  if (state.error && !state.response) {
    return {
      response: `Error: ${state.error}`,
    };
  }
  
  // Response should already be set by previous nodes
  // This node can add final formatting if needed
  return {};
}