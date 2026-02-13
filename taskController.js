/**
 * Task Controller
 * Handles all task-related business logic and database operations
 * Integrates DSA structures (Queue, Stack, TopologicalSort)
 */

const db = require('../db/db');
const Queue = require('../dsa/queue');
const Stack = require('../dsa/stack');
const TopologicalSort = require('../dsa/topologicalSort');

// Global state management
const taskQueue = new Queue();
const actionStack = new Stack();

/**
 * Get all tasks from database
 */
async function getAllTasks() {
    try {
        const tasks = await db.query(
            'SELECT * FROM tasks ORDER BY created_at DESC'
        );
        return tasks;
    } catch (error) {
        throw new Error(`Failed to fetch tasks: ${error.message}`);
    }
}

/**
 * Get task by ID
 */
async function getTaskById(taskId) {
    try {
        const tasks = await db.query(
            'SELECT * FROM tasks WHERE task_id = ?',
            [taskId]
        );
        return tasks.length > 0 ? tasks[0] : null;
    } catch (error) {
        throw new Error(`Failed to fetch task: ${error.message}`);
    }
}

/**
 * Create a new task
 * Pushes action to stack for undo functionality
 */
async function createTask(taskData) {
    try {
        const { task_name, priority, status } = taskData;
        
        // Validate inputs
        if (!task_name || task_name.trim().length === 0) {
            throw new Error('Task name is required');
        }
        
        const validPriorities = ['High', 'Medium', 'Low'];
        if (!validPriorities.includes(priority)) {
            throw new Error('Invalid priority. Must be High, Medium, or Low');
        }

        // Insert task
        const result = await db.query(
            'INSERT INTO tasks (task_name, priority, status) VALUES (?, ?, ?)',
            [task_name, priority, status || 'Pending']
        );

        const taskId = result.insertId;
        const newTask = await getTaskById(taskId);

        // Log action
        await db.query(
            'INSERT INTO execution_logs (task_id, action, new_status, details) VALUES (?, ?, ?, ?)',
            [taskId, 'Created', newTask.status, `Task "${task_name}" created`]
        );

        // Push to undo stack
        actionStack.push({
            type: 'create',
            task: newTask,
            timestamp: new Date()
        });

        return newTask;
    } catch (error) {
        throw new Error(`Failed to create task: ${error.message}`);
    }
}

/**
 * Update task status
 * Pushes action to stack for undo functionality
 */
async function updateTaskStatus(taskId, newStatus) {
    try {
        const validStatuses = ['Pending', 'Running', 'Completed'];
        if (!validStatuses.includes(newStatus)) {
            throw new Error('Invalid status. Must be Pending, Running, or Completed');
        }

        // Get current task state
        const currentTask = await getTaskById(taskId);
        if (!currentTask) {
            throw new Error('Task not found');
        }

        const previousStatus = currentTask.status;

        // Update task
        await db.query(
            'UPDATE tasks SET status = ? WHERE task_id = ?',
            [newStatus, taskId]
        );

        // Log action
        await db.query(
            'INSERT INTO execution_logs (task_id, action, previous_status, new_status, details) VALUES (?, ?, ?, ?, ?)',
            [taskId, 'Updated', previousStatus, newStatus, `Status changed from ${previousStatus} to ${newStatus}`]
        );

        // Push to undo stack
        actionStack.push({
            type: 'update',
            task: currentTask,
            previousState: { status: previousStatus },
            newState: { status: newStatus },
            timestamp: new Date()
        });

        return await getTaskById(taskId);
    } catch (error) {
        throw new Error(`Failed to update task: ${error.message}`);
    }
}

/**
 * Delete a task
 * Pushes action to stack for undo functionality
 */
async function deleteTask(taskId) {
    try {
        const task = await getTaskById(taskId);
        if (!task) {
            throw new Error('Task not found');
        }

        // Get dependencies before deletion
        const dependencies = await db.query(
            'SELECT * FROM task_dependencies WHERE task_id = ? OR depends_on_task_id = ?',
            [taskId, taskId]
        );

        // Delete task (cascades to dependencies and logs)
        await db.query('DELETE FROM tasks WHERE task_id = ?', [taskId]);

        // Log action (create log entry before foreign key is deleted)
        // We'll insert this separately since the task is deleted
        try {
            await db.query(
                'INSERT INTO execution_logs (task_id, action, previous_status, details) VALUES (?, ?, ?, ?)',
                [taskId, 'Deleted', task.status, `Task "${task.task_name}" deleted`]
            );
        } catch (e) {
            // Log might fail due to foreign key, that's ok
            console.log('Log creation skipped for deleted task');
        }

        // Push to undo stack
        actionStack.push({
            type: 'delete',
            task: task,
            dependencies: dependencies,
            timestamp: new Date()
        });

        return { success: true, message: 'Task deleted successfully' };
    } catch (error) {
        throw new Error(`Failed to delete task: ${error.message}`);
    }
}

/**
 * Add task dependency
 * Validates for circular dependencies using TopologicalSort
 */
async function addDependency(taskId, dependsOnTaskId) {
    try {
        // Validate tasks exist
        const task = await getTaskById(taskId);
        const dependsOnTask = await getTaskById(dependsOnTaskId);
        
        if (!task || !dependsOnTask) {
            throw new Error('One or both tasks not found');
        }

        // Check for self-dependency
        if (taskId === dependsOnTaskId) {
            throw new Error('A task cannot depend on itself');
        }

        // Get all tasks and dependencies
        const allTasks = await getAllTasks();
        const allDependencies = await db.query(
            'SELECT task_id, depends_on_task_id FROM task_dependencies'
        );

        // Check if adding this dependency would create a cycle
        const wouldCreateCycle = TopologicalSort.wouldCreateCycle(
            allTasks,
            allDependencies,
            taskId,
            dependsOnTaskId
        );

        if (wouldCreateCycle) {
            throw new Error('Adding this dependency would create a circular dependency');
        }

        // Add dependency
        await db.query(
            'INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (?, ?)',
            [taskId, dependsOnTaskId]
        );

        return { 
            success: true, 
            message: `Dependency added: Task ${taskId} now depends on Task ${dependsOnTaskId}` 
        };
    } catch (error) {
        // Handle duplicate dependency error
        if (error.code === 'ER_DUP_ENTRY') {
            throw new Error('This dependency already exists');
        }
        throw new Error(`Failed to add dependency: ${error.message}`);
    }
}

/**
 * Get all dependencies
 */
async function getAllDependencies() {
    try {
        const dependencies = await db.query(
            'SELECT * FROM task_dependencies ORDER BY dependency_id'
        );
        return dependencies;
    } catch (error) {
        throw new Error(`Failed to fetch dependencies: ${error.message}`);
    }
}

/**
 * Schedule tasks using TopologicalSort and Queue
 * Returns execution order respecting dependencies and priorities
 */
async function scheduleTasks() {
    try {
        const tasks = await getAllTasks();
        const dependencies = await getAllDependencies();

        // Perform topological sort
        const sortResult = TopologicalSort.sort(tasks, dependencies);

        if (!sortResult.success) {
            throw new Error(sortResult.message);
        }

        // Clear existing queue
        taskQueue.clear();

        // Get tasks in topological order
        const orderedTasks = sortResult.order.map(taskId => 
            tasks.find(t => t.task_id === taskId)
        );

        // Add to queue and update execution order
        for (let i = 0; i < orderedTasks.length; i++) {
            const task = orderedTasks[i];
            taskQueue.enqueue(task);
            
            // Update execution_order in database
            await db.query(
                'UPDATE tasks SET execution_order = ? WHERE task_id = ?',
                [i + 1, task.task_id]
            );
        }

        // Apply priority sorting within dependency levels
        taskQueue.sortByPriority();

        return {
            success: true,
            executionOrder: taskQueue.getAll(),
            message: `${orderedTasks.length} tasks scheduled successfully`
        };
    } catch (error) {
        throw new Error(`Failed to schedule tasks: ${error.message}`);
    }
}

/**
 * Execute tasks from queue sequentially
 * Updates status to Running -> Completed
 */
async function executeTasks() {
    try {
        // Schedule tasks first
        await scheduleTasks();

        const executedTasks = [];
        const errors = [];

        // Execute each task in queue
        while (!taskQueue.isEmpty()) {
            const task = taskQueue.dequeue();
            
            try {
                // Update status to Running
                await db.query(
                    'UPDATE tasks SET status = ? WHERE task_id = ?',
                    ['Running', task.task_id]
                );

                // Simulate task execution (in real scenario, this would be actual work)
                // For demo, we just mark it as completed after brief delay
                
                // Update status to Completed
                await db.query(
                    'UPDATE tasks SET status = ? WHERE task_id = ?',
                    ['Completed', task.task_id]
                );

                // Log execution
                await db.query(
                    'INSERT INTO execution_logs (task_id, action, previous_status, new_status, details) VALUES (?, ?, ?, ?, ?)',
                    [task.task_id, 'Executed', 'Pending', 'Completed', `Task "${task.task_name}" executed successfully`]
                );

                executedTasks.push(task);
            } catch (error) {
                errors.push({
                    task_id: task.task_id,
                    task_name: task.task_name,
                    error: error.message
                });
            }
        }

        return {
            success: errors.length === 0,
            executedTasks: executedTasks,
            errors: errors,
            message: `${executedTasks.length} tasks executed successfully${errors.length > 0 ? `, ${errors.length} failed` : ''}`
        };
    } catch (error) {
        throw new Error(`Failed to execute tasks: ${error.message}`);
    }
}

/**
 * Undo last action using Stack
 * Supports undo for create, update, and delete operations
 */
async function undoLastAction() {
    try {
        if (actionStack.isEmpty()) {
            throw new Error('No actions to undo');
        }

        const lastAction = actionStack.pop();

        switch (lastAction.type) {
            case 'create':
                // Undo create: delete the task
                await db.query(
                    'DELETE FROM tasks WHERE task_id = ?',
                    [lastAction.task.task_id]
                );
                
                return { 
                    success: true, 
                    message: `Undid task creation: "${lastAction.task.task_name}"` 
                };

            case 'update':
                // Undo update: restore previous status
                await db.query(
                    'UPDATE tasks SET status = ? WHERE task_id = ?',
                    [lastAction.previousState.status, lastAction.task.task_id]
                );
                
                await db.query(
                    'INSERT INTO execution_logs (task_id, action, previous_status, new_status, details) VALUES (?, ?, ?, ?, ?)',
                    [lastAction.task.task_id, 'Rolled Back', lastAction.newState.status, lastAction.previousState.status, `Undid status change`]
                );
                
                return { 
                    success: true, 
                    message: `Undid status change for task: "${lastAction.task.task_name}"` 
                };

            case 'delete':
                // Undo delete: recreate the task
                await db.query(
                    'INSERT INTO tasks (task_id, task_name, priority, status, execution_order) VALUES (?, ?, ?, ?, ?)',
                    [lastAction.task.task_id, lastAction.task.task_name, lastAction.task.priority, lastAction.task.status, lastAction.task.execution_order]
                );
                
                // Restore dependencies
                for (const dep of lastAction.dependencies) {
                    await db.query(
                        'INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (?, ?)',
                        [dep.task_id, dep.depends_on_task_id]
                    );
                }
                
                await db.query(
                    'INSERT INTO execution_logs (task_id, action, details) VALUES (?, ?, ?)',
                    [lastAction.task.task_id, 'Rolled Back', `Undid task deletion: "${lastAction.task.task_name}"`]
                );
                
                return { 
                    success: true, 
                    message: `Undid task deletion: "${lastAction.task.task_name}"` 
                };

            default:
                throw new Error('Unknown action type');
        }
    } catch (error) {
        throw new Error(`Failed to undo action: ${error.message}`);
    }
}

/**
 * Get execution logs
 */
async function getExecutionLogs(limit = 50) {
    try {
        const logs = await db.query(
            'SELECT * FROM execution_logs ORDER BY executed_at DESC LIMIT ?',
            [limit]
        );
        return logs;
    } catch (error) {
        throw new Error(`Failed to fetch execution logs: ${error.message}`);
    }
}

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTaskStatus,
    deleteTask,
    addDependency,
    getAllDependencies,
    scheduleTasks,
    executeTasks,
    undoLastAction,
    getExecutionLogs
};
