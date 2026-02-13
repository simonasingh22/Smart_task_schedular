/**
 * Database Connection Module
 * Handles MySQL connection pooling and query execution
 */

const mysql = require('mysql2/promise');

// Database configuration
// NOTE: Hardcoded for quick local testing. Change these values for your env or
// restore the environment-variable-based configuration before production use.
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'password', // <- set your local MySQL root password here
    database: 'task_scheduler',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

/**
 * Execute a query with parameters
 * @param {string} sql - SQL query
 * @param {Array} params - Query parameters
 * @returns {Promise} - Query results
 */
async function query(sql, params = []) {
    try {
        const [rows] = await pool.execute(sql, params);
        return rows;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
}

/**
 * Execute a transaction with multiple queries
 * @param {Function} callback - Async function that receives connection
 * @returns {Promise} - Transaction result
 */
async function transaction(callback) {
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        console.error('Transaction error:', error);
        throw error;
    } finally {
        connection.release();
    }
}

/**
 * Test database connection
 * @returns {Promise<boolean>}
 */
async function testConnection() {
    try {
        await pool.query('SELECT 1');
        console.log('✓ Database connection successful');
        return true;
    } catch (error) {
        console.error('✗ Database connection failed:', error.message);
        return false;
    }
}

module.exports = {
    query,
    transaction,
    testConnection,
    pool
};
