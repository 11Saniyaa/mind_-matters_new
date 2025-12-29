# How to Start Backend Server

## Quick Start

1. Open a **NEW** terminal/PowerShell window
2. Navigate to backend folder:
   ```powershell
   cd C:\Users\Hp\Desktop\mind_matters\mindmatters_backend
   ```
3. Start the server:
   ```powershell
   npm start
   ```
   OR
   ```powershell
   node server.js
   ```

## What You Should See

When the server starts successfully, you'll see:
```
✅ MySQL connected successfully
✅ Database tables initialized
🚀 Server running on port 5000
```

## Troubleshooting

### Port 5000 Already in Use
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

### MySQL Connection Error
- Check your `.env` file has correct MySQL credentials
- Make sure MySQL service is running
- Test connection: `node test-mysql-connection.js`

### Check Server Status
```powershell
node check-server.js
```

## Keep Server Running

- **DO NOT** close the terminal window while server is running
- The server must stay running for the frontend to work
- To stop: Press `Ctrl+C` in the terminal




