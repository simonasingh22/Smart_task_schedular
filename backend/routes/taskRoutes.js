/**
 * API Routes for Task Scheduler
 * Defines all REST endpoints
 */

const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

/**
 * GET /api/tasks
 * Get all tasks
 */
router.get('/tasks', async (req, res) => {
    try {
        const tasks = await taskController.getAllTasks();
        res.json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/tasks/:id
 * Get task by ID
 */
router.get('/tasks/:id', async (req, res) => {
    try {
        const task = await taskController.getTaskById(parseInt(req.params.id));
        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }
        res.json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/tasks
 * Create a new task
 * Body: { task_name, priority, status }
 */
router.post('/tasks', async (req, res) => {
    try {
        const task = await taskController.createTask(req.body);
        res.status(201).json({ success: true, data: task });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

/**
 * PUT /api/tasks/:id/status
 * Update task status
 * Body: { status }
 */
router.put('/tasks/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const task = await taskController.updateTaskStatus(parseInt(req.params.id), status);
        res.json({ success: true, data: task });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
router.delete('/tasks/:id', async (req, res) => {
    try {
        const result = await taskController.deleteTask(parseInt(req.params.id));
        res.json(result);
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/dependencies
 * Get all task dependencies
 */
router.get('/dependencies', async (req, res) => {
    try {
        const dependencies = await taskController.getAllDependencies();
        res.json({ success: true, data: dependencies });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/dependencies
 * Add a task dependency
 * Body: { task_id, depends_on_task_id }
 */
router.post('/dependencies', async (req, res) => {
    try {
        const { task_id, depends_on_task_id } = req.body;
        const result = await taskController.addDependency(
            parseInt(task_id),
            parseInt(depends_on_task_id)
        );
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/tasks/schedule
 * Schedule tasks using topological sort
 */
router.post('/tasks/schedule', async (req, res) => {
    try {
        const result = await taskController.scheduleTasks();
        res.json(result);
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/tasks/execute
 * Execute all scheduled tasks
 */
router.post('/tasks/execute', async (req, res) => {
    try {
        const result = await taskController.executeTasks();
        res.json(result);
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/undo
 * Undo last action
 */
router.post('/undo', async (req, res) => {
    try {
        const result = await taskController.undoLastAction();
        res.json(result);
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/logs
 * Get execution logs
 */
router.get('/logs', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const logs = await taskController.getExecutionLogs(limit);
        res.json({ success: true, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
