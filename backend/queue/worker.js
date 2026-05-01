const { Worker, Queue } = require('bullmq');
const InstagramAccount = require('../models/InstagramAccount');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const connection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379
};

// Python script worker
const worker = new Worker('instagram-automation', async job => {
  const { accountId, targetUsername, action, campaignId } = job.data;

  try {
    // Get account details
    const account = await InstagramAccount.findById(accountId);
    if (!account || account.status !== 'active') {
      throw new Error('Account not found or inactive');
    }

    console.log(`Processing account: ${account.username} -> ${targetUsername}`);

    // Prepare proxy configuration for Python script
    const proxyConfig = account.proxy ? {
      ip: account.proxy.ip,
      port: account.proxy.port,
      username: account.proxy.username || '',
      password: account.proxy.password || '',
      type: account.proxy.type || 'http'
    } : null;

    // Create temporary config file for Python script
    const config = {
      username: account.username,
      password: account.password, // In production, decrypt here
      target_username: targetUsername,
      action: action,
      proxy: proxyConfig,
      user_agent: account.userAgent,
      headless: true
    };

    const configPath = path.join(__dirname, '..', 'temp', `${accountId}.json`);
    if (!fs.existsSync(path.dirname(configPath))) {
      fs.mkdirSync(path.dirname(configPath), { recursive: true });
    }

    fs.writeFileSync(configPath, JSON.stringify(config));

    // Execute Python automation script
    const pythonProcess = spawn(
      process.env.PYTHON_PATH || 'python',
      [
        path.join(__dirname, '..', 'automation', 'instagram_bot.py'),
        '--config', configPath,
        '--account-id', accountId
      ],
      {
        stdio: 'pipe',
        timeout: 120000 // 2 minutes max per account
      }
    );

    let output = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
      console.log(`[${account.username}]`, data.toString().trim());
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
      console.error(`[${account.username} ERROR]`, data.toString().trim());
    });

    const exitCode = await new Promise((resolve) => {
      pythonProcess.on('close', resolve);
    });

    // Clean up temp file
    if (fs.existsSync(configPath)) {
      fs.unlinkSync(configPath);
    }

    const success = exitCode === 0;

    // Update account status based on result
    account.updateAfterAction(success);

    if (success) {
      account.status = 'active';
    } else {
      account.failedAttempts += 1;
      if (account.failedAttempts >= 3) {
        account.status = 'rate_limited';
      }
    }

    await account.save();

    return {
      success,
      accountId,
      username: account.username,
      exitCode,
      output: output.substring(0, 500),
      actionPerformed: action
    };

  } catch (error) {
    console.error(`Job failed: ${error.message}`);
    throw error;
  }
}, {
  connection,
  concurrency: 3 // Process 3 accounts simultaneously
});

worker.on('completed', job => {
  console.log(`Job ${job.id} completed:`, job.returnvalue);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err.message);
});

worker.on('stalled', job => {
  console.warn(`Job ${job.id} stalled - retrying`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Shutting down worker...');
  await worker.close();
  process.exit(0);
});

console.log('BullMQ Worker started - Processing Instagram automation');

module.exports = worker;
