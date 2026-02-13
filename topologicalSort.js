/**
 * Topological Sort Implementation with Cycle Detection
 * Used to determine valid task execution order based on dependencies
 * 
 * Algorithm: Kahn's Algorithm (BFS-based)
 * Time Complexity: O(V + E) where V = tasks, E = dependencies
 * Space Complexity: O(V + E)
 * 
 * Features:
 * - Detects circular dependencies (cycles in DAG)
 * - Returns valid execution order if no cycles exist
 * - Provides detailed cycle information for debugging
 */

class TopologicalSort {
    /**
     * Perform topological sort on task dependency graph
     * @param {Array} tasks - Array of task objects
     * @param {Array} dependencies - Array of dependency objects [{task_id, depends_on_task_id}]
     * @returns {Object} - {success: boolean, order: Array, cycle: Array|null}
     */
    static sort(tasks, dependencies) {
        // Edge case: No tasks
        if (!tasks || tasks.length === 0) {
            return { success: true, order: [], cycle: null };
        }

        // Build adjacency list and in-degree map
        const graph = {}; // task_id -> [dependent_task_ids]
        const inDegree = {}; // task_id -> number of dependencies
        
        // Initialize graph and in-degree for all tasks
        tasks.forEach(task => {
            graph[task.task_id] = [];
            inDegree[task.task_id] = 0;
        });

        // Build graph from dependencies
        dependencies.forEach(dep => {
            // dep.task_id depends on dep.depends_on_task_id
            // So depends_on_task_id -> task_id edge
            if (graph[dep.depends_on_task_id]) {
                graph[dep.depends_on_task_id].push(dep.task_id);
            }
            if (inDegree[dep.task_id] !== undefined) {
                inDegree[dep.task_id]++;
            }
        });

        // Kahn's Algorithm: BFS-based topological sort
        const queue = [];
        const result = [];

        // Start with tasks that have no dependencies (in-degree = 0)
        for (const taskId in inDegree) {
            if (inDegree[taskId] === 0) {
                queue.push(parseInt(taskId));
            }
        }

        // Process tasks in BFS order
        while (queue.length > 0) {
            const currentTaskId = queue.shift();
            result.push(currentTaskId);

            // Reduce in-degree for dependent tasks
            graph[currentTaskId].forEach(dependentTaskId => {
                inDegree[dependentTaskId]--;
                
                // If all dependencies satisfied, add to queue
                if (inDegree[dependentTaskId] === 0) {
                    queue.push(dependentTaskId);
                }
            });
        }

        // Check for cycles: if result doesn't include all tasks, there's a cycle
        if (result.length !== tasks.length) {
            // Find tasks involved in cycle
            const cycleNodes = [];
            for (const taskId in inDegree) {
                if (inDegree[taskId] > 0) {
                    cycleNodes.push(parseInt(taskId));
                }
            }

            return {
                success: false,
                order: [],
                cycle: cycleNodes,
                message: `Circular dependency detected involving tasks: ${cycleNodes.join(', ')}`
            };
        }

        return {
            success: true,
            order: result,
            cycle: null
        };
    }

    /**
     * Detect if adding a new dependency would create a cycle
     * @param {Array} tasks - Array of task objects
     * @param {Array} dependencies - Current dependencies
     * @param {number} fromTaskId - Task that will depend on toTaskId
     * @param {number} toTaskId - Task that fromTaskId will depend on
     * @returns {boolean} - true if adding dependency would create cycle
     */
    static wouldCreateCycle(tasks, dependencies, fromTaskId, toTaskId) {
        // Create hypothetical dependency list with new dependency
        const testDependencies = [...dependencies, {
            task_id: fromTaskId,
            depends_on_task_id: toTaskId
        }];

        // Try topological sort with new dependency
        const result = this.sort(tasks, testDependencies);
        
        return !result.success;
    }

    /**
     * Get all tasks that depend on a given task (direct and indirect)
     * @param {number} taskId - Task to find dependents for
     * @param {Array} dependencies - Array of dependencies
     * @returns {Set} - Set of task IDs that depend on taskId
     */
    static getAllDependents(taskId, dependencies) {
        const dependents = new Set();
        const queue = [taskId];
        const visited = new Set();

        while (queue.length > 0) {
            const current = queue.shift();
            
            if (visited.has(current)) continue;
            visited.add(current);

            // Find all tasks that directly depend on current
            dependencies.forEach(dep => {
                if (dep.depends_on_task_id === current && !visited.has(dep.task_id)) {
                    dependents.add(dep.task_id);
                    queue.push(dep.task_id);
                }
            });
        }

        return dependents;
    }
}

module.exports = TopologicalSort;
