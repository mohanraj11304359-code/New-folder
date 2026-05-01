const express = require('express');
const InstagramAccount = require('../models/InstagramAccount');
const { Queue } = require('bullmq');
const { spawn } = require('child_process');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// BullMQ Configuration
const connection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379
};

const automationQueue = new Queue('instagram-automation', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 60000 },
    removeOnComplete: true,
    removeOnFail: false
  }
});

// Start automation campaign
router.post('/campaign/start', async (req, res) => {
  try {
    const { targetUrl, accounts, action = 'follow' } = req.body;

    if (!targetUrl) {
      return res.status(400).json({ error: 'Target URL is required' });
    }

    // Extract target username from URL
    const targetMatch = targetUrl.match(/instagram\.com\/([^/?]+)/);
    const targetUsername = targetMatch ? targetMatch[1] : null;

    if (!targetUsername) {
      return res.status(400).json({ error: 'Invalid Instagram URL' });
    }

    // Get accounts to process
    let accountsToProcess = [];
    if (accounts && accounts.length > 0) {
      // Use specific accounts provided
      accountsToProcess = await InstagramAccount.find({
        _id: { $in: accounts },
        status: 'active'
      });
    } else {
      // Get active accounts ready for action
      accountsToProcess = await InstagramAccount.find({
        status: 'active',
        nextActionTime: { $lte: new Date() }
      }).limit(50);
    }

    if (accountsToProcess.length === 0) {
      return res.status(400).json({ error: 'No accounts available for automation' });
    }

    // Create campaign record
    const campaignId = uuidv4();
    const campaign = {
      id: campaignId,
      targetUsername,
      action,
      totalAccounts: accountsToProcess.length,
      status: 'queued',
      createdAt: new Date()
    };

    // Queue jobs for each account
    const jobPromises = accountsToProcess.map(account => {
      return automationQueue.add('process-account', {
        accountId: account._id,
        targetUsername,
        action,
        campaignId
      });
    });

    await Promise.all(jobPromises);

    res.json({
      message: 'Campaign started',
      campaign,
      queued: accountsToProcess.length,
      target: targetUsername
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Stop campaign
router.post('/campaign/stop', async (req, res) => {
  try {
    const { campaignId } = req.body;

    await automationQueue.clean(0, 'active'); // Clear pending jobs

    res.json({ message: 'Campaign stopped' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get automation stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await automationQueue.getJobCounts();

    // Get accounts summary
    const accountStats = await InstagramAccount.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalActions: { $sum: '$actionsPerformed' }
        }
      }
    ]);

    res.json({
      queue: stats,
      accounts: accountStats,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
