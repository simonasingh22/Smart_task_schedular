/**
 * Queue Implementation for Task Scheduling
 * FIFO (First In First Out) data structure
 * Used to manage task execution order
 * 
 * Operations:
 * - enqueue(task): Add task to end of queue - O(1)
 * - dequeue(): Remove and return task from front - O(1)
 * - peek(): View front task without removing - O(1)
 * - isEmpty(): Check if queue is empty - O(1)
 */

class Queue {
    constructor() {
        this.items = [];
    }

    /**
     * Add task to the end of the queue
     * @param {Object} task - Task object to add
     */
    enqueue(task) {
        this.items.push(task);
    }

    /**
     * Remove and return the task at the front of the queue
     * @returns {Object|null} - First task in queue or null if empty
     */
    dequeue() {
        if (this.isEmpty()) {
            return null;
        }
        return this.items.shift();
    }

    /**
     * View the task at the front without removing it
     * @returns {Object|null} - First task in queue or null if empty
     */
    peek() {
        if (this.isEmpty()) {
            return null;
        }
        return this.items[0];
    }

    /**
     * Check if queue is empty
     * @returns {boolean}
     */
    isEmpty() {
        return this.items.length === 0;
    }

    /**
     * Get number of tasks in queue
     * @returns {number}
     */
    size() {
        return this.items.length;
    }

    /**
     * Clear all tasks from queue
     */
    clear() {
        this.items = [];
    }

    /**
     * Get all tasks in queue without modifying it
     * @returns {Array} - Array of all tasks
     */
    getAll() {
        return [...this.items];
    }

    /**
     * Sort queue by priority (High > Medium > Low)
     * Used for priority-based scheduling
     */
    sortByPriority() {
        const priorityMap = { 'High': 3, 'Medium': 2, 'Low': 1 };
        this.items.sort((a, b) => {
            return priorityMap[b.priority] - priorityMap[a.priority];
        });
    }
}

module.exports = Queue;
