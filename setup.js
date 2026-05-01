#!/usr/bin/env node
/**
 * Quick Setup Script for Instagram Account Manager
 * Guides through initial configuration
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🚀 Instagram Account Manager - Quick Setup\n');

// Generate secrets
const generateSecret = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, '.env.example');

// Check if .env already exists
if (fs.existsSync(envPath)) {
  console.log('⚠️  .env file already exists. Backup and overwrite? (y/N)');
  const response = process.stdin.read();
  if (response.toLowerCase().trim() !== 'y') {
    console.log('Setup cancelled.');
    process.exit(0);
  }
}

// Create .env content
const envContent = `NODE_ENV=development
PORT=3001

# MongoDB
MONGODB_URI=mongodb://localhost:27017/instagram_manager

# JWT Secret (generated)
JWT_SECRET=${generateSecret(48)}

# Encryption Key (32 chars)
ENCRYPTION_KEY=${generateSecret(32)}

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# Python
PYTHON_PATH=python3

# Admin Credentials (CHANGE THESE!)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=${generateSecret(12)}

# Rate Limits
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;

// Write .env file
fs.writeFileSync(envPath, envContent);
console.log('✅ Created .env file with secure secrets');

// Create directories
const dirs = [
  'backend/logs',
  'backend/temp',
  'automation/logs',
  'frontend/build'
];

dirs.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// Setup instructions
console.log('\n📋 Next Steps:');
console.log('1. Install dependencies: npm install');
console.log('2. Setup Python: cd automation && pip install -r requirements.txt');
console.log('3. Start MongoDB:   (Windows) net start MongoDB');
console.log('4. Start Redis:     redis-server');
console.log('5. Start backend:   npm run dev');
console.log('6. Start worker:    npm run worker');
console.log('7. Start frontend:  cd frontend && npm start');
console.log('\n🔐 Default admin login (check .env):');
console.log(`   Username: ${process.env.ADMIN_USERNAME || 'admin'}`);
console.log('   Password: (see .env file)');
console.log('\n⚠️  Important Security Notes:');
console.log('   • Change admin credentials in .env');
console.log('   • Use HTTPS in production');
console.log('   • Never commit .env to git');
console.log('   • Use strong proxy for 100+ accounts');
