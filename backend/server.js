/**
 * Express Server for Smart Task Scheduler
 * Main entry point for backend application
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db/db');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api', taskRoutes);

// Root route - serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// Start server
async function startServer() {
    try {
        // Test database connection
        const dbConnected = await db.testConnection();
        
        if (!dbConnected) {
            console.error('⚠️  Warning: Database connection failed. Please check your MySQL configuration.');
            console.error('   Make sure MySQL is running and credentials in db/db.js are correct.');
        }

        app.listen(PORT, () => {
            console.log('╔════════════════════════════════════════════╗');
            console.log('║   SMART TASK SCHEDULER - SERVER RUNNING    ║');
            console.log('╚════════════════════════════════════════════╝');
            console.log('');
            console.log(`🚀 Server:     http://localhost:${PORT}`);
            console.log(`📡 API:        http://localhost:${PORT}/api`);
            console.log(`💾 Database:   ${dbConnected ? '✓ Connected' : '✗ Not Connected'}`);
            console.log('');
            console.log('Available Endpoints:');
            console.log('  GET    /api/tasks           - Get all tasks');
            console.log('  POST   /api/tasks           - Create task');
            console.log('  PUT    /api/tasks/:id/status - Update task status');
            console.log('  DELETE /api/tasks/:id       - Delete task');
            console.log('  POST   /api/dependencies    - Add dependency');
            console.log('  GET    /api/dependencies    - Get dependencies');
            console.log('  POST   /api/tasks/execute   - Execute tasks');
            console.log('  POST   /api/undo            - Undo last action');
            console.log('  GET    /api/logs            - Get execution logs');
            console.log('');
            console.log('Press Ctrl+C to stop');
            console.log('════════════════════════════════════════════');
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nShutting down gracefully...');
    process.exit(0);
});

startServer();

module.exports = app;
