#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { TaskBridge } from './utils/task-bridge.js';

// Initialize bridges
const taskBridge = new TaskBridge();

// Create MCP server
const server = new McpServer({
  name: 'tasky-mcp-agent',
  version: '0.1.0',
});

// Task Management Tools
server.tool(
  'tasky_create_task',
  'Create a new Tasky task with title, description, due date, tags, and other properties',
  {
    title: z.string().describe('Task title'),
    description: z.string().optional().describe('Task description'),
    dueDate: z.string().optional().describe('Due date in ISO format'),
    tags: z.array(z.string()).optional().describe('Array of tag strings'),
    affectedFiles: z.array(z.string()).optional().describe('Array of file paths'),
    estimatedDuration: z.number().optional().describe('Estimated duration in minutes'),
    dependencies: z.array(z.string()).optional().describe('Array of dependency task IDs'),
    reminderEnabled: z.boolean().optional().describe('Enable reminder for this task'),
    reminderTime: z.string().optional().describe('Reminder time in HH:MM format'),
    assignedAgent: z.enum(['claude', 'gemini']).optional().describe('Assigned AI agent'),
    executionPath: z.string().optional().describe('Path for task execution'),
    // Legacy support
    random_string: z.string().optional().describe('If provided, used as title when title is missing'),
  },
  async (args) => {
    try {
      // Use random_string as title if title is missing (legacy support)
      const title = args.title || args.random_string;
      if (!title) {
        throw new Error('Either title or random_string must be provided');
      }

      const assignedAgent = args.assignedAgent || 'claude';

      const result = await taskBridge.createTask({
        title,
        description: args.description,
        dueDate: args.dueDate,
        tags: args.tags || [],
        affectedFiles: args.affectedFiles || [],
        estimatedDuration: args.estimatedDuration,
        dependencies: args.dependencies || [],
        reminderEnabled: args.reminderEnabled || false,
        reminderTime: args.reminderTime,
        assignedAgent,
        executionPath: args.executionPath,
      });

      // Return the CallToolResult directly
      return result;
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error creating task: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  'tasky_list_tasks',
  'List all Tasky tasks with optional filtering',
  {
    status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).optional().describe('Filter by task status'),
    tag: z.string().optional().describe('Filter by tag'),
    limit: z.number().optional().describe('Maximum number of tasks to return'),
  },
  async (args) => {
    try {
      const result = await taskBridge.listTasks({
        status: args.status,
        tag: args.tag,
        limit: args.limit,
      });
      return result;
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error listing tasks: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);



server.tool(
  'tasky_update_task',
  'Update an existing Tasky task',
  {
    id: z.string().optional().describe('Task ID to update (optional if matchTitle provided)'),
    matchTitle: z.string().optional().describe('Exact or approximate task title to identify the task when id is not provided'),
    // If user provides just `title` and other fields, we treat it as the match title
    // Use `newTitle` when changing the title value
    title: z.string().optional().describe('Task title to match (alias for matchTitle when id is not provided). Prefer newTitle to change the title'),
    newTitle: z.string().optional().describe('New task title (use this to rename)'),
    description: z.string().optional().describe('New task description'),
    status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).optional().describe('New task status'),
    dueDate: z.string().optional().describe('New due date in ISO format'),
    tags: z.array(z.string()).optional().describe('New array of tag strings'),
    affectedFiles: z.array(z.string()).optional().describe('New array of file paths'),
    estimatedDuration: z.number().optional().describe('New estimated duration in minutes'),
    dependencies: z.array(z.string()).optional().describe('New array of dependency task IDs'),
    reminderEnabled: z.boolean().optional().describe('Enable/disable reminder for this task'),
    reminderTime: z.string().optional().describe('New reminder time in HH:MM format'),
    assignedAgent: z.enum(['claude', 'gemini']).optional().describe('New assigned AI agent'),
    executionPath: z.string().optional().describe('New path for task execution'),
  },
  async (args) => {
    try {
      let { id, matchTitle, title, newTitle, name, newName, ...updates } = args as any;
      // If no id/matchTitle but title is present along with other updates, use it as matchTitle
      if (!id && !matchTitle && title && Object.keys(updates).length > 0) {
        matchTitle = title;
      }
      // Accept `name` as alias for matching title
      if (!id && !matchTitle && name && Object.keys(updates).length > 0) {
        matchTitle = name;
      }
      // Promote newTitle to updates.title
      if (newTitle) updates.title = newTitle;
      // Accept newName as alias for new title
      if (!updates.title && newName) updates.title = newName;
      // If both matchTitle and updates.title are missing but title exists in updates, allow it
      if (!updates.title && newTitle == null && args?.title && id) {
        // If the user provided id and title alone, treat that as renaming
        updates.title = args.title;
      }
      if (typeof updates.status === 'string') {
        const s = updates.status.toLowerCase();
        const map: Record<string, string> = {
          pending: 'PENDING',
          in_progress: 'IN_PROGRESS',
          completed: 'COMPLETED',
          cancelled: 'ARCHIVED'
        };
        updates.status = map[s] || updates.status.toUpperCase();
      }
      const result = await taskBridge.updateTask({ id, matchTitle, updates });
      return result;
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error updating task: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  'tasky_delete_task',
  'Delete a Tasky task by ID or exact title',
  {
    id: z.string().optional().describe('Task ID to delete'),
    title: z.string().optional().describe('Exact task title to delete (used when id not provided)'),
  },
  async (args) => {
    try {
      if (!args?.id && !args?.title) {
        throw new Error('Provide either id or title');
      }
      const result = await taskBridge.deleteTask(args);
      return result;
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error deleting task: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  'tasky_execute_task',
  'Execute a selected task by updating status to IN_PROGRESS or COMPLETED',
  {
    id: z.string().optional().describe('Task ID to execute (optional if title or matchTitle provided)'),
    matchTitle: z.string().optional().describe('Exact or approximate task title to identify the task'),
    title: z.string().optional().describe('Task title to match (alias for matchTitle). Also accepts natural phrases like "execute <title>"'),
    name: z.string().optional().describe('Alias for title'),
    status: z.enum(['IN_PROGRESS', 'COMPLETED']).optional().describe('New task status (defaults to IN_PROGRESS)'),
  },
  async (args) => {
    try {
      // Normalize possible lowercase status inputs from models
      if (typeof (args as any).status === 'string') {
        const s = String((args as any).status).toLowerCase();
        (args as any).status = s === 'completed' ? 'COMPLETED' : s === 'in_progress' ? 'IN_PROGRESS' : (args as any).status;
      }
      const result = await taskBridge.executeTask(args);
      return result;
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error executing task: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  }
);


// Start the server using stdio transport
async function main() {
  console.error('Starting Tasky MCP server with stdio transport...');

  const transport = new StdioServerTransport();

  // Connect the server to the transport
  await server.connect(transport);

  console.error('Tasky MCP server connected via stdio');

  // Handle graceful shutdown
  process.on('SIGTERM', () => {
    console.error('Received SIGTERM, shutting down gracefully');
    process.exit(0);
  });

  process.on('SIGINT', () => {
    console.error('Received SIGINT, shutting down gracefully');
    process.exit(0);
  });
}

main().catch((error) => {
  console.error('MCP server fatal error:', error);
  process.exit(1);
});
