import { ChatOpenAI } from '@langchain/openai';
import type { TaskflowState, Task } from '../state.js';
import { saveTasks } from '../../storage/tasks.js';

// Initialize LLM
const llm = new ChatOpenAI({
  modelName: 'gpt-4o-mini',
  temperature: 0,
});

// ─────────────────────────────────────────────────────────────
// PRIORITIZE TASKS NODE
// ─────────────────────────────────────────────────────────────

export async function prioritizeNode(state: TaskflowState): Promise<Partial<TaskflowState>> {
  const { tasks } = state;
  
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  
  if (pendingTasks.length === 0) {
    return {
      response: 'No pending tasks to prioritize',
    };
  }
  
  const taskList = pendingTasks
    .map(t => `- ID: ${t.id}, Title: "${t.title}", Tags: [${t.tags.join(', ')}]`)
    .join('\n');
  
  const prompt = `You are a productivity assistant. Analyze these tasks and assign a priority (high, medium, or low) to each one.

Tasks:
${taskList}

Consider:
- Urgency implied by the title
- Work-related tasks may be higher priority
- Tasks with deadlines or time-sensitive words (urgent, ASAP, today) are high priority

Respond in this exact JSON format:
{
  "priorities": [
    { "id": "1", "priority": "high", "reason": "brief reason" },
    { "id": "2", "priority": "medium", "reason": "brief reason" }
  ]
}

Only return the JSON, no other text.`;

  try {
    const response = await llm.invoke(prompt);
    const content = typeof response.content === 'string' 
      ? response.content 
      : JSON.stringify(response.content);
    
    // Parse the AI response
    const parsed = JSON.parse(content);
    
    // Update tasks with priorities
    const updatedTasks = tasks.map(task => {
      const priorityInfo = parsed.priorities.find((p: any) => p.id === task.id);
      if (priorityInfo) {
        return { ...task, priority: priorityInfo.priority };
      }
      return task;
    });
    
    saveTasks(updatedTasks);
    
    // Build response message
    let responseMsg = '🎯 Tasks prioritized:\n\n';
    parsed.priorities.forEach((p: any) => {
      const task = pendingTasks.find(t => t.id === p.id);
      const emoji = p.priority === 'high' ? '🔴' : p.priority === 'medium' ? '🟡' : '🔵';
      responseMsg += `${emoji} #${p.id} ${task?.title}\n   ${p.reason}\n\n`;
    });
    
    return {
      tasks: updatedTasks,
      aiResponse: content,
      response: responseMsg.trim(),
    };
  } catch (error) {
    console.error('Prioritize error:', error);
    return {
      error: 'Failed to prioritize tasks',
      response: 'Sorry, I had trouble prioritizing your tasks. Please try again.',
    };
  }
}

// ─────────────────────────────────────────────────────────────
// SUGGEST NEXT TASK NODE
// ─────────────────────────────────────────────────────────────

export async function suggestNode(state: TaskflowState): Promise<Partial<TaskflowState>> {
  const { tasks } = state;
  
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  
  if (pendingTasks.length === 0) {
    return {
      response: '🎉 No pending tasks! You\'re all caught up.',
    };
  }
  
  const taskList = pendingTasks
    .map(t => {
      const priority = t.priority ? ` (Priority: ${t.priority})` : '';
      return `- ID: ${t.id}, Title: "${t.title}"${priority}, Tags: [${t.tags.join(', ')}]`;
    })
    .join('\n');
  
  const prompt = `You are a productivity assistant. Based on these pending tasks, suggest which ONE task the user should work on next and explain why.

Tasks:
${taskList}

Consider:
- High priority tasks should generally be done first
- Quick wins (simple tasks) can build momentum
- Work tasks during work hours might take precedence

Respond conversationally in 2-3 sentences. Start with "I suggest working on..." and include the task ID.`;

  try {
    const response = await llm.invoke(prompt);
    const content = typeof response.content === 'string' 
      ? response.content 
      : JSON.stringify(response.content);
    
    return {
      aiResponse: content,
      response: `💡 ${content}`,
    };
  } catch (error) {
    console.error('Suggest error:', error);
    return {
      error: 'Failed to suggest task',
      response: 'Sorry, I had trouble suggesting a task. Please try again.',
    };
  }
}