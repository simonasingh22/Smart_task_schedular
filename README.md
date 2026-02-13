# 🚀 Smart Task Scheduler

A production-grade task scheduling system powered by Data Structures & Algorithms (DSA), built with vanilla JavaScript and MySQL.

## 🎯 Overview

This application demonstrates advanced DSA concepts in a real-world scenario:
- **Queue** for task execution management (FIFO)
- **Stack** for undo/rollback operations (LIFO)
- **Topological Sort** with cycle detection for dependency resolution (Kahn's Algorithm)

## 📋 Complete Feature List

### ✅ Task Management
- Create tasks with priority levels (High, Medium, Low)
- Update task status (Pending → Running → Completed)
- Delete tasks with cascade dependency cleanup
- View all tasks in organized table

### ✅ Dependency System
- Add dependencies between tasks
- Circular dependency detection using Topological Sort
- Automatic validation before dependency creation
- Self-dependency prevention

### ✅ Smart Scheduling
- Topological Sort (Kahn's Algorithm) for execution order - O(V + E)
- Priority-based scheduling within dependency levels
- Queue-based execution management

### ✅ Undo/Rollback
- Stack-based action history
- Undo task creation
- Undo task deletion (restores dependencies)
- Undo status updates

### ✅ Execution Engine
- Sequential task execution from queue
- Automatic status updates
- Complete execution logging

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | HTML5, Tailwind CSS, Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL 8.0+ |
| **DSA** | Queue, Stack, Topological Sort (custom implementations) |

## 📦 Installation

### Prerequisites
- Node.js 14.x or higher
- MySQL 8.0 or higher
- npm

### Step-by-Step Setup

**1. Install Node.js dependencies**
```bash
npm install
```

**2. Setup MySQL Database**

Login to MySQL:
```bash
mysql -u root -p
```

Run the schema:
```sql
source backend/db/schema.sql
```

Or manually:
```bash
mysql -u root -p < backend/db/schema.sql
```

**3. Configure Database Connection**

Edit `backend/db/db.js` and update:
```javascript
const dbConfig = {
    host: 'localhost',
    user: 'root',                    // Your MySQL username
    password: 'your_password',       // Your MySQL password
    database: 'task_scheduler'
};
```

**4. Start the Server**
```bash
npm start
```

**5. Open in Browser**
```
http://localhost:3000
```

## 📡 REST API Endpoints

### Tasks
```
GET    /api/tasks              - Get all tasks
GET    /api/tasks/:id          - Get task by ID
POST   /api/tasks              - Create new task
PUT    /api/tasks/:id/status   - Update task status
DELETE /api/tasks/:id          - Delete task
```

### Dependencies
```
GET    /api/dependencies       - Get all dependencies
POST   /api/dependencies       - Add dependency
```

### Execution & Control
```
POST   /api/tasks/schedule     - Schedule tasks (topological sort)
POST   /api/tasks/execute      - Execute all tasks
POST   /api/undo               - Undo last action
GET    /api/logs               - Get execution logs
```

## 🗄️ Database Schema

### Tasks Table
```sql
CREATE TABLE tasks (
    task_id INT AUTO_INCREMENT PRIMARY KEY,
    task_name VARCHAR(255) NOT NULL,
    priority ENUM('High', 'Medium', 'Low') NOT NULL,
    status ENUM('Pending', 'Running', 'Completed') NOT NULL,
    execution_order INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Task Dependencies Table
```sql
CREATE TABLE task_dependencies (
    dependency_id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    depends_on_task_id INT NOT NULL,
    FOREIGN KEY (task_id) REFERENCES tasks(task_id) ON DELETE CASCADE,
    FOREIGN KEY (depends_on_task_id) REFERENCES tasks(task_id) ON DELETE CASCADE,
    UNIQUE KEY unique_dependency (task_id, depends_on_task_id)
);
```

### Execution Logs Table
```sql
CREATE TABLE execution_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    action ENUM('Created', 'Updated', 'Deleted', 'Executed', 'Rolled Back') NOT NULL,
    previous_status ENUM('Pending', 'Running', 'Completed') DEFAULT NULL,
    new_status ENUM('Pending', 'Running', 'Completed') DEFAULT NULL,
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details TEXT,
    FOREIGN KEY (task_id) REFERENCES tasks(task_id) ON DELETE CASCADE
);
```

## 🧠 DSA Implementation Details

### Queue (FIFO)
```javascript
class Queue {
    enqueue(task)   // O(1) - Add to end
    dequeue()       // O(1) - Remove from front
    peek()          // O(1) - View front
    isEmpty()       // O(1) - Check if empty
    sortByPriority() // Sort by priority
}
```

### Stack (LIFO)
```javascript
class Stack {
    push(action)    // O(1) - Add to top
    pop()           // O(1) - Remove from top
    peek()          // O(1) - View top
    isEmpty()       // O(1) - Check if empty
}
```

### Topological Sort (Kahn's Algorithm)
```javascript
class TopologicalSort {
    sort(tasks, dependencies)           // O(V + E)
    wouldCreateCycle(...)               // O(V + E)
    getAllDependents(taskId, deps)      // O(V + E)
}
```

## 📊 Complexity Analysis

| Operation | Time Complexity | Space Complexity |
|-----------|----------------|------------------|
| Queue Operations | O(1) | O(n) |
| Stack Operations | O(1) | O(n) |
| Topological Sort | O(V + E) | O(V + E) |
| Cycle Detection | O(V + E) | O(V) |

Where:
- V = Number of tasks (vertices)
- E = Number of dependencies (edges)
- n = Number of items in queue/stack

## 🎮 Usage Guide

### Creating a Task
1. Enter task name in the form
2. Select priority level (High/Medium/Low)
3. Optionally select a dependency
4. Click "ADD TASK"

### Executing Tasks
1. Click the "EXECUTE" button
2. Tasks will be scheduled using topological sort
3. Execution happens sequentially
4. Status updates automatically: Pending → Running → Completed

### Undo Operation
1. Click "UNDO" to reverse the last action
2. Supports undo for create, delete, and update operations

## 🐛 Edge Cases Handled

1. **Empty Queue**: Graceful handling when no tasks exist
2. **Circular Dependencies**: Detection and rejection before creation
3. **Self-Dependencies**: Prevented at validation level
4. **Cascading Deletes**: Proper cleanup of dependencies
5. **Invalid Undo**: Check for empty stack before undo
6. **Duplicate Dependencies**: Prevented with UNIQUE constraint

## 🎨 Design Features

- **Industrial/Utilitarian Aesthetic** with dark theme
- **JetBrains Mono** monospace font for technical appearance
- **Color-coded Priority Badges**:
  - High: Red (#ef4444)
  - Medium: Amber (#f59e0b)
  - Low: Blue (#3b82f6)
- **Animated Status Indicators**
- **Real-time Execution Logs**
- **Fully Responsive Layout**
- **Hover Effects** and smooth transitions

## 📁 Project Structure

```
TaskScheduler/
├── frontend/
│   ├── index.html          # Main UI
│   ├── style.css           # Industrial design styling
│   └── script.js           # API integration & UI logic
├── backend/
│   ├── server.js           # Express server
│   ├── routes/
│   │   └── taskRoutes.js   # REST API endpoints
│   ├── controllers/
│   │   └── taskController.js # Business logic
│   ├── dsa/
│   │   ├── queue.js        # Queue implementation
│   │   ├── stack.js        # Stack implementation
│   │   └── topologicalSort.js # Topological sort + cycle detection
│   └── db/
│       ├── db.js           # MySQL connection
│       └── schema.sql      # Database schema + sample data
├── package.json            # Dependencies
└── README.md              # Documentation
```

## 🧪 Testing the Application

### Manual Testing
1. Create 3-4 tasks with different priorities
2. Add dependencies between tasks
3. Try to create a circular dependency (should be rejected)
4. Execute tasks and watch the order
5. Test undo functionality
6. Delete a task and undo the deletion

### API Testing with curl
```bash
# Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"task_name":"Setup Database","priority":"High","status":"Pending"}'

# Add dependency
curl -X POST http://localhost:3000/api/dependencies \
  -H "Content-Type: application/json" \
  -d '{"task_id":2,"depends_on_task_id":1}'

# Execute tasks
curl -X POST http://localhost:3000/api/tasks/execute

# Undo last action
curl -X POST http://localhost:3000/api/undo
```

## 🔧 Code Quality Features

- ✅ Clean separation of concerns (DSA ≠ API ≠ UI)
- ✅ Comprehensive error handling
- ✅ Edge case handling
- ✅ Interview-ready code with comments
- ✅ RESTful API design
- ✅ SQL injection prevention (parameterized queries)
- ✅ Input validation
- ✅ Transaction support for critical operations

## 🚀 Production Deployment

For production deployment:
1. Set environment variables for DB credentials
2. Enable HTTPS/SSL
3. Add authentication/authorization
4. Implement rate limiting
5. Add input sanitization
6. Configure CORS for production domain
7. Set up logging (Winston/Morgan)
8. Add monitoring (PM2)

## 👨‍💻 Perfect for Interviews

This project demonstrates:
- **DSA Proficiency**: Queue, Stack, Graph algorithms
- **System Design**: Multi-tier architecture
- **Database Design**: Normalized schema with foreign keys
- **API Design**: RESTful principles
- **Error Handling**: Comprehensive validation
- **Code Quality**: Clean, documented, production-ready

## 📝 License

MIT License - Free to use for learning and interviews

---

**Built for DSA learning and technical interview preparation** 🎯
