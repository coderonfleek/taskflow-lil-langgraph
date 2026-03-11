import chalk from 'chalk';
import type { Task } from '../storage/tasks.js';

/**
 * Display a success message
 */
export function success(message: string): void {
  console.log(chalk.green('✓'), message);
}

/**
 * Display an error message
 */
export function error(message: string): void {
  console.log(chalk.red('✗'), message);
}

/**
 * Display an info message
 */
export function info(message: string): void {
  console.log(chalk.blue('ℹ'), message);
}

/**
 * Display a warning message
 */
export function warn(message: string): void {
  console.log(chalk.yellow('⚠'), message);
}

/**
 * Format a single task for display
 */
export function formatTask(task: Task): string {
  const status = task.status === 'completed' 
    ? chalk.green('✓') 
    : chalk.gray('○');
  
  const id = chalk.dim(`#${task.id}`);
  
  const title = task.status === 'completed'
    ? chalk.strikethrough.gray(task.title)
    : task.title;
  
  const priority = task.priority
    ? formatPriority(task.priority)
    : '';
  
  const tags = task.tags.length > 0
    ? chalk.cyan(task.tags.map(t => `@${t}`).join(' '))
    : '';
  
  return `${status} ${id} ${title} ${priority} ${tags}`.trim();
}

/**
 * Format priority badge
 */
function formatPriority(priority: 'high' | 'medium' | 'low'): string {
  switch (priority) {
    case 'high':
      return chalk.bgRed.white(' HIGH ');
    case 'medium':
      return chalk.bgYellow.black(' MED ');
    case 'low':
      return chalk.bgBlue.white(' LOW ');
  }
}

/**
 * Display a list of tasks
 */
export function displayTaskList(tasks: Task[], title?: string): void {
  if (title) {
    console.log(chalk.bold(`\n${title}`));
    console.log(chalk.dim('─'.repeat(40)));
  }
  
  if (tasks.length === 0) {
    console.log(chalk.dim('  No tasks found'));
    return;
  }
  
  tasks.forEach(task => {
    console.log(`  ${formatTask(task)}`);
  });
  
  console.log();
}

/**
 * Display a header for AI responses
 */
export function aiHeader(title: string): void {
  console.log();
  console.log(chalk.magenta.bold(`🤖 ${title}`));
  console.log(chalk.dim('─'.repeat(40)));
}

/**
 * Display a spinner-like loading message
 */
export function thinking(): void {
  process.stdout.write(chalk.dim('Thinking...'));
}

/**
 * Clear the thinking message
 */
export function clearThinking(): void {
  process.stdout.clearLine(0);
  process.stdout.cursorTo(0);
}