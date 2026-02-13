/**
 * Stack Implementation for Undo/Rollback Operations
 * LIFO (Last In First Out) data structure
 * Used to track user actions for undo functionality
 * 
 * Operations:
 * - push(action): Add action to top of stack - O(1)
 * - pop(): Remove and return action from top - O(1)
 * - peek(): View top action without removing - O(1)
 * - isEmpty(): Check if stack is empty - O(1)
 */

class Stack {
    constructor() {
        this.items = [];
    }

    /**
     * Add action to the top of the stack
     * @param {Object} action - Action object containing operation details
     * Action format: { type: 'create|delete|update', task: {...}, previousState: {...} }
     */
    push(action) {
        this.items.push(action);
    }

    /**
     * Remove and return the action at the top of the stack
     * @returns {Object|null} - Last action or null if empty
     */
    pop() {
        if (this.isEmpty()) {
            return null;
        }
        return this.items.pop();
    }

    /**
     * View the action at the top without removing it
     * @returns {Object|null} - Last action or null if empty
     */
    peek() {
        if (this.isEmpty()) {
            return null;
        }
        return this.items[this.items.length - 1];
    }

    /**
     * Check if stack is empty
     * @returns {boolean}
     */
    isEmpty() {
        return this.items.length === 0;
    }

    /**
     * Get number of actions in stack
     * @returns {number}
     */
    size() {
        return this.items.length;
    }

    /**
     * Clear all actions from stack
     */
    clear() {
        this.items = [];
    }

    /**
     * Get all actions in stack without modifying it
     * @returns {Array} - Array of all actions
     */
    getAll() {
        return [...this.items];
    }
}

module.exports = Stack;
