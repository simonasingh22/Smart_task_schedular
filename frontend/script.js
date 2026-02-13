/**
 * Smart Task Scheduler - Frontend JavaScript
 * Handles all UI interactions and API communication
 */

// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// State Management
let tasks = [];
let dependencies = [];
let logs = [];

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskNameInput = document.getElementById('taskName');
const taskPrioritySelect = document.getElementById('taskPriority');
const dependsOnSelect = document.getElementById('dependsOn');
const taskTableBody = document.getElementById('taskTableBody');
const executeBtn = document.getElementById('executeBtn');
const undoBtn = document.getElementById('undoBtn');
const statusBar = document.getElementById('statusBar');
const statusText = document.getElementById('statusText');
const executionLogs = document.getElementById('executionLogs');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    loadTasks();
    loadDependencies();
    loadLogs();
});

// Event Listeners
function initializeEventListeners() {
    taskForm.addEventListener('submit', handleCreateTask);
    executeBtn.addEventListener('click', handleExecuteTasks);
    undoBtn.addEventListener('click', handleUndo);
}

// API Functions
async function apiRequest(endpoint, method = 'GET', data = null) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data && method !== 'GET') {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const result = await response.json();

        if (!result.success && result.error) {
            throw new Error(result.error);
        }

        return result;
    } catch (error) {
        console.error('API Error:', error);
        showStatus(error.message, 'error');
        throw error;
    }
}

// Load Data Functions
async function loadTasks() {
    try {
        const result = await apiRequest('/tasks');
        tasks = result.data || [];
        updateDependencySelect();
        renderTasks();
    } catch (error) {
        console.error('Failed to load tasks:', error);
    }
}

async function loadDependencies() {
    try {
        const result = await apiRequest('/dependencies');
        dependencies = result.data || [];
    } catch (error) {
        console.error('Failed to load dependencies:', error);
    }
}

async function loadLogs() {
    try {
        const result = await apiRequest('/logs');
        logs = result.data || [];
        renderLogs();
    } catch (error) {
        console.error('Failed to load logs:', error);
    }
}

// Task Handlers
async function handleCreateTask(e) {
    e.preventDefault();

    const taskData = {
        task_name: taskNameInput.value.trim(),
        priority: taskPrioritySelect.value,
        status: 'Pending'
    };

    try {
        // Create task
        const result = await apiRequest('/tasks', 'POST', taskData);
        showStatus(`Task "${result.data.task_name}" created successfully`, 'success');

        // Add dependency if selected
        const dependsOnTaskId = dependsOnSelect.value;
        if (dependsOnTaskId) {
            await apiRequest('/dependencies', 'POST', {
                task_id: result.data.task_id,
                depends_on_task_id: parseInt(dependsOnTaskId)
            });
            showStatus(`Dependency added successfully`, 'success');
        }

        // Reset form
        taskForm.reset();

        // Reload data
        await loadTasks();
        await loadDependencies();
        await loadLogs();
    } catch (error) {
        console.error('Failed to create task:', error);
    }
}

async function handleUpdateStatus(taskId, newStatus) {
    try {
        await apiRequest(`/tasks/${taskId}/status`, 'PUT', { status: newStatus });
        showStatus('Task status updated', 'success');
        await loadTasks();
        await loadLogs();
    } catch (error) {
        console.error('Failed to update task:', error);
    }
}

async function handleDeleteTask(taskId, taskName) {
    if (!confirm(`Are you sure you want to delete task "${taskName}"?`)) {
        return;
    }

    try {
        await apiRequest(`/tasks/${taskId}`, 'DELETE');
        showStatus(`Task "${taskName}" deleted`, 'success');
        await loadTasks();
        await loadDependencies();
        await loadLogs();
    } catch (error) {
        console.error('Failed to delete task:', error);
    }
}

async function handleExecuteTasks() {
    try {
        executeBtn.disabled = true;
        executeBtn.classList.add('loading');
        
        const result = await apiRequest('/tasks/execute', 'POST');
        
        if (result.success) {
            showStatus(result.message, 'success');
        } else {
            showStatus(result.message, 'error');
        }

        await loadTasks();
        await loadLogs();
    } catch (error) {
        console.error('Failed to execute tasks:', error);
    } finally {
        executeBtn.disabled = false;
        executeBtn.classList.remove('loading');
    }
}

async function handleUndo() {
    try {
        undoBtn.disabled = true;
        const result = await apiRequest('/undo', 'POST');
        showStatus(result.message, 'success');
        await loadTasks();
        await loadDependencies();
        await loadLogs();
    } catch (error) {
        console.error('Failed to undo:', error);
    } finally {
        undoBtn.disabled = false;
    }
}

// Rendering Functions
function renderTasks() {
    if (tasks.length === 0) {
        taskTableBody.innerHTML = `
            <tr class="empty-state">
                <td colspan="6" class="text-center py-12">
                    <div class="text-zinc-600 text-sm">
                        <div class="mb-2">[ NO TASKS IN QUEUE ]</div>
                        <div class="text-xs">Initialize first task to begin</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    taskTableBody.innerHTML = tasks.map(task => `
        <tr>
            <td class="font-mono">#${task.task_id}</td>
            <td>${escapeHtml(task.task_name)}</td>
            <td>
                <span class="badge-priority ${task.priority.toLowerCase()}">
                    ${task.priority}
                </span>
            </td>
            <td>
                <span class="badge-status ${task.status.toLowerCase()}">
                    ${task.status}
                </span>
            </td>
            <td class="text-center">
                ${task.execution_order ? `<span class="text-emerald-500 font-semibold">#${task.execution_order}</span>` : '<span class="text-zinc-600">-</span>'}
            </td>
            <td>
                <div class="flex gap-2">
                    ${task.status === 'Pending' ? `
                        <button class="btn-action" onclick="handleUpdateStatus(${task.task_id}, 'Running')">
                            Run
                        </button>
                    ` : ''}
                    <button class="btn-action btn-delete" onclick="handleDeleteTask(${task.task_id}, '${escapeHtml(task.task_name).replace(/'/g, "\\'")}')">
                        Del
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderLogs() {
    if (logs.length === 0) {
        executionLogs.innerHTML = `
            <div class="log-entry text-zinc-600 text-sm">
                [ System initialized - Awaiting commands ]
            </div>
        `;
        return;
    }

    executionLogs.innerHTML = logs.slice(0, 20).map(log => {
        const timestamp = new Date(log.executed_at).toLocaleTimeString();
        return `
            <div class="log-entry">
                <span class="timestamp">[${timestamp}]</span>
                <span class="action">${log.action.toUpperCase()}</span>
                <span class="details">- Task #${log.task_id}: ${escapeHtml(log.details || '')}</span>
            </div>
        `;
    }).join('');

    // Auto-scroll to bottom
    executionLogs.scrollTop = executionLogs.scrollHeight;
}

function updateDependencySelect() {
    dependsOnSelect.innerHTML = '<option value="">None (Independent)</option>';
    
    tasks.forEach(task => {
        const option = document.createElement('option');
        option.value = task.task_id;
        option.textContent = `Task #${task.task_id}: ${task.task_name}`;
        dependsOnSelect.appendChild(option);
    });
}

// UI Helper Functions
function showStatus(message, type = 'success') {
    statusText.textContent = message;
    statusBar.className = `status-bar ${type}`;
    statusBar.classList.remove('hidden');

    setTimeout(() => {
        statusBar.classList.add('hidden');
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Auto-refresh tasks every 10 seconds
setInterval(() => {
    loadTasks();
    loadLogs();
}, 10000);
