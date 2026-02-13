# Quick Setup Guide

## Installation (5 Minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Setup MySQL Database

**Option A: Using MySQL Command Line**
```bash
# Login to MySQL
mysql -u root -p

# Inside MySQL, run:
source backend/db/schema.sql
exit
```

**Option B: Using MySQL Workbench**
1. Open MySQL Workbench
2. Connect to your local MySQL server
3. File → Open SQL Script → Select `backend/db/schema.sql`
4. Execute the script
5. Verify tables were created

### Step 3: Configure Database Credentials

Edit `backend/db/db.js` and update these lines (around line 8):

```javascript
const dbConfig = {
    host: 'localhost',
    user: 'root',                    // ← Your MySQL username
    password: 'your_password_here',  // ← Your MySQL password
    database: 'task_scheduler'
};
```

### Step 4: Start the Server
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════╗
║   SMART TASK SCHEDULER - SERVER RUNNING    ║
╚════════════════════════════════════════════╝

🚀 Server:     http://localhost:3000
📡 API:        http://localhost:3000/api
💾 Database:   ✓ Connected
```

### Step 5: Open in Browser
```
http://localhost:3000
```

## Verification

✅ Check server is running on port 3000  
✅ Database connection successful  
✅ Frontend loads in browser  
✅ Can create a task  
✅ Can execute tasks  

## Common Issues

### "Cannot find module 'express'"
**Solution:** Run `npm install`

### "Access denied for user"
**Solution:** Check username/password in `backend/db/db.js`

### "Unknown database 'task_scheduler'"
**Solution:** Run `source backend/db/schema.sql` in MySQL

### "Port 3000 already in use"
**Solution:** 
- Option 1: Change PORT in `backend/server.js`
- Option 2: Kill process using port 3000:
  ```bash
  # On Mac/Linux
  lsof -ti:3000 | xargs kill -9
  
  # On Windows
  netstat -ano | findstr :3000
  taskkill /PID <PID> /F
  ```

### Database tables not created
**Solution:**
```sql
-- Check if database exists
SHOW DATABASES LIKE 'task_scheduler';

-- Use the database
USE task_scheduler;

-- Check tables
SHOW TABLES;

-- If empty, re-run schema
source backend/db/schema.sql;
```

## Testing the Application

1. **Create a task**
   - Enter "Test Task 1"
   - Select "High" priority
   - Click "ADD TASK"

2. **Create dependent task**
   - Enter "Test Task 2"
   - Select "Medium" priority
   - In dependency dropdown, select "Task #1: Test Task 1"
   - Click "ADD TASK"

3. **Execute tasks**
   - Click "EXECUTE" button
   - Watch status change: Pending → Running → Completed
   - Check execution order column

4. **Test undo**
   - Click "UNDO" button
   - Verify last action was reversed

## Development Mode

For auto-restart on file changes:
```bash
npm run dev
```

## Next Steps

- Explore DSA code in `backend/dsa/`
- Review API endpoints in `backend/routes/`
- Check database queries in `backend/controllers/`
- Customize UI in `frontend/style.css`

## Need Help?

- Check README.md for detailed documentation
- Review code comments in each file
- Verify Node.js version: `node --version` (should be 14+)
- Verify MySQL version: `mysql --version` (should be 8.0+)

---

Happy Coding! 🚀
