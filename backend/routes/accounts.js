const express = require('express');
const InstagramAccount = require('../models/InstagramAccount');
const { body, validationResult } = require('express-validator');
const router = express.Router();

// Validation rules
const accountValidation = [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  body('proxy.ip').optional().isIP(),
  body('proxy.port').optional().isInt({ min: 1, max: 65535 }),
  body('dailyLimit').optional().isInt({ min: 1, max: 50 })
];

// Get all accounts with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const accounts = await InstagramAccount.find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const total = await InstagramAccount.countDocuments();

    res.json({
      accounts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get accounts ready for action (nextActionTime <= now)
router.get('/ready', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const now = new Date();

    const accounts = await InstagramAccount.find({
      status: 'active',
      nextActionTime: { $lte: now }
    })
    .sort({ nextActionTime: 1 })
    .limit(limit);

    res.json({ accounts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create single account
router.post('/', accountValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password, proxy, userAgent, dailyLimit } = req.body;

    const existing = await InstagramAccount.findOne({ username });
    if (existing) {
      return res.status(409).json({ error: 'Account already exists' });
    }

    const account = new InstagramAccount({
      username,
      password,
      proxy: proxy || null,
      userAgent: userAgent || null,
      dailyLimit: dailyLimit || 10
    });

    await account.save();
    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk import accounts
router.post('/bulk', async (req, res) => {
  try {
    const { accounts } = req.body;

    if (!Array.isArray(accounts)) {
      return res.status(400).json({ error: 'Accounts must be an array' });
    }

    const results = [];
    const errors = [];

    for (const [index, acc] of accounts.entries()) {
      try {
        const account = new InstagramAccount({
          username: acc.username,
          password: acc.password,
          proxy: acc.proxy || null,
          userAgent: acc.userAgent || null,
          dailyLimit: acc.dailyLimit || 10
        });
        await account.save();
        results.push({ index, status: 'success', id: account._id });
      } catch (error) {
        errors.push({ index, username: acc.username, error: error.message });
      }
    }

    res.json({
      message: 'Bulk import completed',
      imported: results.length,
      failed: errors.length,
      errors
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update account status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['active', 'banned', 'rate_limited', 'inactive'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const account = await InstagramAccount.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    res.json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update action count (called after automation)
router.patch('/:id/action', async (req, res) => {
  try {
    const { success } = req.body;

    const account = await InstagramAccount.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    account.updateAfterAction(success);
    await account.save();

    res.json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete account
router.delete('/:id', async (req, res) => {
  try {
    const account = await InstagramAccount.findByIdAndDelete(req.params.id);
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }
    res.json({ message: 'Account deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats/summary', async (req, res) => {
  try {
    const total = await InstagramAccount.countDocuments();
    const active = await InstagramAccount.countDocuments({ status: 'active' });
    const banned = await InstagramAccount.countDocuments({ status: 'banned' });
    const rateLimited = await InstagramAccount.countDocuments({ status: 'rate_limited' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const actionsToday = await InstagramAccount.aggregate([
      {
        $match: { lastActionTime: { $gte: today } }
      },
      {
        $group: {
          _id: null,
          totalActions: { $sum: '$actionsPerformed' }
        }
      }
    ]);

    res.json({
      total,
      active,
      banned,
      rateLimited,
      actionsToday: actionsToday[0]?.totalActions || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
