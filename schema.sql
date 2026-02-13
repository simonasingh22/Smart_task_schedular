-- Smart Task Scheduler Database Schema
-- Creates tables for tasks, dependencies, and execution logs

CREATE DATABASE IF NOT EXISTS task_scheduler;
USE task_scheduler;

-- Tasks table: stores all task information
CREATE TABLE IF NOT EXISTS tasks (
    task_id INT AUTO_INCREMENT PRIMARY KEY,
    task_name VARCHAR(255) NOT NULL,
    priority ENUM('High', 'Medium', 'Low') NOT NULL DEFAULT 'Medium',
    status ENUM('Pending', 'Running', 'Completed') NOT NULL DEFAULT 'Pending',
    execution_order INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Task dependencies table: stores task dependency relationships
-- Uses adjacency list representation for dependency graph
CREATE TABLE IF NOT EXISTS task_dependencies (
    dependency_id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    depends_on_task_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(task_id) ON DELETE CASCADE,
    FOREIGN KEY (depends_on_task_id) REFERENCES tasks(task_id) ON DELETE CASCADE,
    UNIQUE KEY unique_dependency (task_id, depends_on_task_id),
    INDEX idx_task_id (task_id),
    INDEX idx_depends_on (depends_on_task_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Execution logs table: tracks task execution history
CREATE TABLE IF NOT EXISTS execution_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    action ENUM('Created', 'Updated', 'Deleted', 'Executed', 'Rolled Back') NOT NULL,
    previous_status ENUM('Pending', 'Running', 'Completed') DEFAULT NULL,
    new_status ENUM('Pending', 'Running', 'Completed') DEFAULT NULL,
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details TEXT,
    FOREIGN KEY (task_id) REFERENCES tasks(task_id) ON DELETE CASCADE,
    INDEX idx_task_id (task_id),
    INDEX idx_executed_at (executed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sample insert queries for testing

-- Insert sample tasks
INSERT INTO tasks (task_name, priority, status) VALUES
    ('Initialize Database', 'High', 'Pending'),
    ('Setup Backend API', 'High', 'Pending'),
    ('Create Frontend UI', 'Medium', 'Pending'),
    ('Implement Authentication', 'High', 'Pending'),
    ('Write Unit Tests', 'Medium', 'Pending'),
    ('Deploy to Production', 'Low', 'Pending');

-- Insert sample dependencies
-- Task 2 depends on Task 1
INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (2, 1);
-- Task 3 depends on Task 2
INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (3, 2);
-- Task 4 depends on Task 2
INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (4, 2);
-- Task 5 depends on Task 3 and Task 4
INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (5, 3);
INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (5, 4);
-- Task 6 depends on Task 5
INSERT INTO task_dependencies (task_id, depends_on_task_id) VALUES (6, 5);

-- Sample execution log
INSERT INTO execution_logs (task_id, action, previous_status, new_status, details) VALUES
    (1, 'Created', NULL, 'Pending', 'Task created via API');
