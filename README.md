# Instagram Account Manager

Professional-grade system for managing 100+ Instagram accounts with automated actions and rate limiting.

## Features

- **Multi-Account Management**: Store unlimited Instagram accounts with encrypted credentials
- **Smart Automation**: Python-based Selenium automation with human-like behavior
- **Rate Limiting**: 1-hour delay between actions to prevent bans
- **Proxy Support**: Rotate through different IPs for each account
- **Dashboard UI**: React-based web interface for easy management
- **Task Queue**: BullMQ job queue for reliable task processing
- **Security**: Encrypted passwords, JWT authentication, input validation

## Tech Stack

### Backend
- **Node.js** + Express.js
- **MongoDB** with Mongoose ODM
- **BullMQ** + Redis for job queuing
- **bcryptjs** + JWT for authentication

### Automation
- **Python 3.8+**
- **Selenium 4** with Chrome/ChromeDriver
- **undetected-chromedriver** to bypass detection

### Frontend
- **React 18** with functional components
- **Tailwind CSS** for styling
- **Axios** for API calls
- **React Hot Toast** for notifications

## Architecture

```
┌─────────────────┐
│   React UI      │ ← User interface for managing accounts
│   (Port 3000)   │
└────────┬────────┘
         │ HTTP API
┌────────▼────────┐
│   Express.js    │ ← REST API + Auth + Validation
│   (Port 3001)   │
└────────┬────────┘
         │
    ┌────┴─────┐
    │          │
┌───▼───┐  ┌──▼─────┐
│MongoDB│  │Redis   │ ← BullMQ job queue storage
└───────┘  └────────┘
         │
    ┌────▼─────┐
    │ BullMQ   │ ← Job scheduler with 1-hour delays
    │ Worker   │
    └────┬─────┘
         │ Spawns
    ┌────▼─────────────┐
    │ Python           │ ← Instagram automation
    │ Selenium Bot     │   with proxy rotation
    └──────────────────┘
```

## Installation

### Prerequisites
- Node.js 18+
- Python 3.8+
- MongoDB 4.4+
- Redis 6+ (for BullMQ)

### 1. Clone & Setup

```bash
git clone <your-repo>
cd instagram-account-manager
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create `.env` file in root:

```env
NODE_ENV=development
PORT=3001

# MongoDB
MONGODB_URI=mongodb://localhost:27017/instagram_manager

# JWT (generate secure 32+ char key)
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long

# Encryption (generate 32-char key)
ENCRYPTION_KEY=your_32_character_encryption_key_here!

# Redis
REDIS_URL=redis://127.0.0.1:6379

# Python
PYTHON_PATH=python

# Admin credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=secure_password_123
```

### 4. Setup Python Automation

```bash
cd automation
pip install -r requirements.txt

# Install ChromeDriver
# Download chromedriver from https://chromedriver.chromium.org/
# Or use webdriver-manager (auto-download):
pip install webdriver-manager
```

### 5. Setup MongoDB

```bash
# Start MongoDB service
# On Windows:
net start MongoDB

# On Mac/Linux:
sudo systemctl start mongod

# Create database (optional - auto-created on first use)
mongo
> use instagram_manager
```

### 6. Setup Redis

```bash
# On Windows (using WSL or Redis for Windows)
redis-server

# On Mac
brew services start redis

# On Linux
sudo systemctl start redis
```

### 7. Start the Application

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start

# Start queue worker (separate terminal)
npm run worker
```

### 8. Start Frontend

```bash
cd frontend
npm install
npm start
```

Access the dashboard at: `http://localhost:3000`

## Usage

### 1. Login
Default credentials:
- Username: `admin`
- Password: `admin123` (change in `.env`)

### 2. Add Instagram Accounts

**Option A: Single Add**
```
POST /api/accounts
{
  "username": "your_ig_user",
  "password": "your_ig_pass",
  "proxy": {
    "ip": "192.168.1.1",
    "port": 8080,
    "type": "http"
  },
  "dailyLimit": 10
}
```

**Option B: Bulk Import**
- Go to "Bulk Import" tab
- Paste JSON or CSV data
- Upload file

**CSV Format:**
```
username1,password1,10,proxy1.com,8080
username2,password2,15,,
```

### 3. Configure Proxies

Each account should have a unique proxy:

```json
{
  "proxy": {
    "ip": "proxy.server.com",
    "port": 8080,
    "username": "optional_auth_user",
    "password": "optional_auth_pass",
    "type": "http" // or https, socks5
  }
}
```

### 4. Start Campaign

1. Navigate to Campaign tab
2. Enter target profile URL: `https://instagram.com/target_user/`
3. Select accounts to use
4. Choose action (Follow/Unfollow)
5. Click "Start Campaign"

The system will:
- Queue all selected accounts
- Process them with 1-hour delays between each
- Update account stats automatically
- Handle failures with retries

## Database Schema

### InstagramAccount Collection

```javascript
{
  username: String,           // Instagram username
  encryptedPassword: String,   // BCrypt hashed password
  proxy: {                    // Optional proxy config
    ip: String,
    port: Number,
    username: String,
    password: String,
    type: String // http|https|socks5
  },
  userAgent: String,          // Custom user agent string
  lastActionTime: Date,       // When last action occurred
  nextActionTime: Date,       // Earliest next action
  status: Enum,               // active|banned|rate_limited|inactive
  actionsPerformed: Number,   // Counter
  dailyLimit: Number,         // Max actions per day
  failedAttempts: Number,     // Consecutive failures
  createdAt: Date,
  updatedAt: Date
}
```

## API Reference

### Authentication
All endpoints except `/api/auth/*` require Bearer token.

```
Authorization: Bearer <jwt_token>
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/accounts` | List all accounts (paginated) |
| POST | `/api/accounts` | Add single account |
| POST | `/api/accounts/bulk` | Bulk import accounts |
| PATCH | `/api/accounts/:id/status` | Update status |
| PATCH | `/api/accounts/:id/action` | Mark action performed |
| DELETE | `/api/accounts/:id` | Delete account |
| GET | `/api/accounts/ready` | Get accounts ready for action |
| GET | `/api/accounts/stats/summary` | Get stats overview |
| POST | `/api/automation/campaign/start` | Start automation campaign |
| POST | `/api/automation/campaign/stop` | Stop pending jobs |
| GET | `/api/automation/stats` | Get queue and account stats |
| GET | `/api/health` | Health check |

## Rate Limiting

- **API**: 100 requests per 15 minutes per IP
- **Per Account**: 1 action per hour (configurable via `nextActionTime`)
- **Daily Limit**: Default 10 actions/day (per account)
- **Bulk Actions**: Maximum 50 accounts per campaign

## Security Features

1. **Password Encryption**: BCrypt hashing with salt rounds=10
2. **JWT Authentication**: Access tokens with 24h expiry
3. **Helmet.js**: Security headers
4. **Rate Limiting**: Express-rate-limit on all endpoints
5. **Input Validation**: express-validator on all inputs
6. **Proxy Rotation**: Each account uses separate IP
7. **User Agent Spoofing**: Unique user agent per account
8. **Headless Mode**: Chrome runs headless to prevent detection

## Troubleshooting

### "ChromeDriver not found"
Download from https://chromedriver.chromium.org/ and add to PATH.

### "Redis connection refused"
Start Redis server:
```bash
redis-server
```

### "MongoDB connection error"
Start MongoDB:
```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
```

### "Accounts getting banned"
1. Check proxy quality (use residential/mobile proxies)
2. Reduce daily action limits
3. Increase delays between actions
4. Warm up accounts gradually
5. Use realistic user agents

### "Empty wait list"
No accounts are ready (all on cooldown). Check `nextActionTime` in database.

### "Queue jobs stuck"
Check Redis is running:
```bash
redis-cli ping
# Should return: PONG
```

## Performance Optimization

1. **Database Indexes**: Ensure indexes on `status`, `nextActionTime`
   ```javascript
   db.instagramaccounts.createIndex({ status: 1, nextActionTime: 1 })
   ```

2. **Queue Concurrency**: Adjust worker concurrency in `backend/queue/worker.js`
   ```javascript
   const worker = new Worker('instagram-automation', jobProcessor, {
     concurrency: 5 // Process 5 accounts simultaneously
   });
   ```

3. **Memory Management**: Python script closes Chrome after each action

4. **Redis Persistence**: Configure Redis AOF/RDB for persistence

## Testing

```bash
# Backend tests
cd backend
npm test

# Run linter
npm run lint

# Python tests
cd automation
python -m pytest tests/
```

## Production Deployment

### Using Docker (Recommended)

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]

# docker-compose.yml
version: '3.8'
services:
  mongodb:
    image: mongo:6
    volumes:
      - mongodb_data:/data/db

  redis:
    image: redis:7-alpine

  backend:
    build: .
    ports:
      - "3001:3001"
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/instagram_manager
      - REDIS_URL=redis://redis:6379
    depends_on:
      - mongodb
      - redis

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

  worker:
    build: .
    command: npm run worker
    depends_on:
      - backend
      - redis

volumes:
  mongodb_data:
```

### Environment Variables for Production

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/instagram_manager
REDIS_URL=redis://:password@redis-server:6379
JWT_SECRET=<generate-64-char-secret>
ENCRYPTION_KEY=<generate-32-char-key>
```

## Monitoring & Logs

### Application Logs
```bash
# Backend logs
tail -f backend/logs/app.log

# Worker logs
tail -f backend/logs/worker.log

# Browser console
tail -f automation/logs/bot.log
```

### Redis Monitoring
```bash
redis-cli info stats
redis-cli monitor # Live command monitoring
```

### MongoDB Statistics
```javascript
db.instagramaccounts.aggregate([
  { $group: {
    _id: "$status",
    count: { $sum: 1 },
    totalActions: { $sum: "$actionsPerformed" }
  }}
])
```

## Important Warnings

⚠️ **Legal & Ethical Considerations**

1. Instagram's Terms of Service prohibit automation
2. This tool should only be used on accounts you own
3. Reselling automation services may violate Instagram policies
4. Use at your own risk - we are not responsible for banned accounts

⚠️ **Security**

1. Never commit `.env` or credentials to git
2. Use strong, unique passwords for each Instagram account
3. Store proxy credentials securely
4. Enable 2FA on all Instagram accounts
5. Regularly rotate encryption keys

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push and create PR

## License

MIT License - See LICENSE file for details.

## Support

For issues and questions:
- GitHub Issues: [repo]/issues
- Documentation: /docs

---

**Built with 💜 for professional Instagram marketing**
