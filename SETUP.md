# Quick Setup Guide

## 5-Minute Setup

### 1. Install System Dependencies

**Windows:**
```bash
# Node.js (includes npm)
https://nodejs.org/

# Python
https://www.python.org/downloads/
# Check "Add Python to PATH" during install

# MongoDB
https://www.mongodb.com/try/download/community
# Or use: choco install mongodb-community

# Redis for Windows
https://github.com/microsoftarchive/redis/releases
```

**macOS:**
```bash
brew install node python3 mongodb-community redis
brew services start mongodb-community
brew services start redis
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install -y nodejs npm python3 python3-pip mongodb redis-server
sudo systemctl start mongodb
sudo systemctl start redis
```

### 2. Install ChromeDriver

```bash
# Check Chrome version
google-chrome --version

# Download matching ChromeDriver
# https://chromedriver.chromium.org/downloads

# Extract and add to PATH (Windows)
# C:\chromedriver\chromedriver.exe
# Or use webdriver-manager (auto-download):
pip install webdriver-manager
```

### 3. Clone & Configure

```bash
git clone <your-repo>
cd instagram-account-manager

# Run setup script
node setup.js

# Or manually create .env file (see .env.example)
```

### 4. Install Dependencies

```bash
# Main dependencies
npm install

# Python automation
cd automation
pip install -r requirements.txt
cd ..
```

### 5. Start Services

**Terminal 1 - Backend:**
```bash
npm run dev
# Server: http://localhost:3001
```

**Terminal 2 - Worker:**
```bash
npm run worker
# Processes automation jobs
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm install
npm start
# Dashboard: http://localhost:3000
```

### 6. Login

Default credentials (from .env):
- Username: `admin`
- Password: See `JWT_SECRET` in .env file

**Change immediately after login!**

## Verification Checklist

- [ ] MongoDB running (`mongo` command works)
- [ ] Redis running (`redis-cli ping` returns `PONG`)
- [ ] ChromeDriver in PATH
- [ ] Backend starts without errors
- [ ] Worker connects to Redis
- [ ] Frontend loads at localhost:3000
- [ ] Can login to dashboard
- [ ] Can add a test Instagram account

## Common Issues

### "Cannot find module"
Run `npm install` in backend/ and frontend/ directories

### "MongoDB connection refused"
Start MongoDB service:
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### "Redis connection refused"
Start Redis:
```bash
redis-server
```

### ChromeDriver version mismatch
Download correct version from https://chromedriver.chromium.org/downloads

### Python package errors
```bash
cd automation
pip install -r requirements.txt --upgrade
```

### Port already in use
Change PORT in .env:
```env
PORT=3001
FRONTEND_PORT=3000
```

## First Test

1. Login to dashboard
2. Go to "Accounts" → Add single account
3. Enter test Instagram credentials (use burner account!)
4. Set proxy if available
5. Go to "Campaign" tab
6. Enter target: `https://instagram.com/instagram/`
7. Select test account
8. Click "Start Campaign"
9. Watch worker logs for progress
10. Check if account followed target

## Need Help?

- Check logs: `backend/logs/` and `automation/logs/`
- Verify services: `mongo --eval "db.stats()"` and `redis-cli ping`
- Enable debug mode: `NODE_ENV=development DEBUG=* npm run dev`

---

**Ready to scale with 100+ accounts?** Proceed to main README.md
