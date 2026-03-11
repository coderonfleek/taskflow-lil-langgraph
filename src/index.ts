#!/usr/bin/env node

import 'dotenv/config';
import { Command } from 'commander';
import chalk from 'chalk';
import { runAgent, runAgentWithStreaming } from './agent/runner.js';
import { success, error, info, warn, aiHeader, displayTaskList } from './utils/display.js';

// Create the CLI program
const program = new Command();

program
  .name('taskflow')
  .description('AI-powered task management CLI built with LangGraph.js')
  .version('1.0.0');

// ─────────────────────────────────────────────────────────────
// ADD COMMAND
// ─────────────────────────────────────────────────────────────

program
  .command('add <title>')
  .description('Add a new task')
  .option('-t, --tag <tags...>', 'Add tags to the task')
  .action(async (title: string, options: { tag?: string[] }) => {
    try {
      const result = await runAgent({
        intent: 'add',
        input: title,
        tags: options.tag,
      });
      
      if (result.error) {
        error(result.response);
      } else {
        success(result.response);
      }
    } catch (err) {
      error(`Failed to add task: ${err}`);
    }
  });

// ─────────────────────────────────────────────────────────────
// LIST COMMAND
// ─────────────────────────────────────────────────────────────

program
  .command('list')
  .description('List all tasks')
  .option('-s, --status <status>', 'Filter by status (pending/completed)')
  .option('-t, --tag <tag>', 'Filter by tag')
  .action(async (options: { status?: string; tag?: string }) => {
    try {
      const tags = options.tag ? [options.tag] : [];
      
      const result = await runAgent({
        intent: 'list',
        tags,
      });
      
      if (result.error) {
        error(result.response);
        return;
      }
      
      // Filter by status if provided (node already filtered by tag)
      let tasks = result.filteredTasks;
      if (options.status) {
        tasks = tasks.filter(t => t.status === options.status);
      }
      
      if (tasks.length === 0) {
        info('No tasks found. Add one with: taskflow add "Your task"');
        return;
      }
      
      // Use display utilities for beautiful formatting with colors
      const pending = tasks.filter(t => t.status === 'pending');
      const completed = tasks.filter(t => t.status === 'completed');
      
      if (pending.length > 0) {
        displayTaskList(pending, '📋 Pending Tasks');
      }
      if (completed.length > 0) {
        displayTaskList(completed, '✅ Completed Tasks');
      }
    } catch (err) {
      error(`Failed to list tasks: ${err}`);
    }
  });

// ─────────────────────────────────────────────────────────────
// COMPLETE COMMAND
// ─────────────────────────────────────────────────────────────

program
  .command('complete <id>')
  .description('Mark a task as completed')
  .action(async (id: string) => {
    try {
      const result = await runAgent({
        intent: 'complete',
        taskId: id,
      });
      
      if (result.error) {
        error(result.response);
      } else {
        success(result.response);
      }
    } catch (err) {
      error(`Failed to complete task: ${err}`);
    }
  });

// ─────────────────────────────────────────────────────────────
// DELETE COMMAND
// ─────────────────────────────────────────────────────────────

program
  .command('delete <id>')
  .description('Delete a task')
  .action(async (id: string) => {
    try {
      const result = await runAgent({
        intent: 'delete',
        taskId: id,
      });
      
      if (result.error) {
        error(result.response);
      } else {
        success(result.response);
      }
    } catch (err) {
      error(`Failed to delete task: ${err}`);
    }
  });

// ─────────────────────────────────────────────────────────────
// PRIORITIZE COMMAND (AI-powered with streaming)
// ─────────────────────────────────────────────────────────────

program
  .command('prioritize')
  .description('AI analyzes and prioritizes your tasks')
  .action(async () => {
    try {
      aiHeader('Analyzing your tasks...');
      
      const result = await runAgent({
        intent: 'prioritize',
      });
      
      if (result.error) {
        error(result.response);
      } else {
        console.log(result.response);
        console.log();
      }
    } catch (err) {
      error(`Failed to prioritize tasks: ${err}`);
    }
  });

// ─────────────────────────────────────────────────────────────
// SUGGEST COMMAND (AI-powered with streaming)
// ─────────────────────────────────────────────────────────────

program
  .command('suggest')
  .description('AI suggests what task to work on next')
  .option('--stream', 'Stream the response in real-time')
  .action(async (options: { stream?: boolean }) => {
    try {
      aiHeader('Thinking about your tasks...');
      
      if (options.stream) {
        // Stream the response token by token
        process.stdout.write(chalk.cyan('💡 '));
        
        const result = await runAgentWithStreaming(
          { intent: 'suggest' },
          (token) => process.stdout.write(token)
        );
        
        console.log('\n');
        
        if (result.error) {
          error(result.error);
        }
      } else {
        // Regular non-streaming response
        const result = await runAgent({
          intent: 'suggest',
        });
        
        if (result.error) {
          error(result.response);
        } else {
          console.log(result.response);
          console.log();
        }
      }
    } catch (err) {
      error(`Failed to suggest task: ${err}`);
    }
  });

// ─────────────────────────────────────────────────────────────
// HELP FOR NO COMMAND
// ─────────────────────────────────────────────────────────────

// Show help if no command provided
if (process.argv.length === 2) {
  program.help();
}

// Parse command line arguments
program.parse();