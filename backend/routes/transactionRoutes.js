const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

// Apply protection to all transaction routes
router.use(protect);

// @desc    Get user's transactions (with optional filters)
// @route   GET /api/transactions
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { type, category, startDate, endDate, search } = req.query;
    
    // Construct query object
    const query = { user: req.user.id };

    // Filter by type (income or expense)
    if (type && ['income', 'expense'].includes(type)) {
      query.type = type;
    }

    // Filter by category
    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    // Filter by date range
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        // Set to end of the day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    // Search query on description or category
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    // Fetch transactions sorted by date descending
    const transactions = await Transaction.find(query).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    console.error('Fetch Transactions Error:', error.message);
    res.status(500).json({ message: 'Server error fetching transactions' });
  }
});

// @desc    Create a transaction
// @route   POST /api/transactions
// @access  Private
router.post('/', async (req, res) => {
  const { type, category, amount, date, description } = req.body;

  if (!type || !category || !amount) {
    return res.status(400).json({ message: 'Type, category and amount are required' });
  }

  try {
    const transaction = await Transaction.create({
      user: req.user.id,
      type,
      category,
      amount: Number(amount),
      date: date ? new Date(date) : undefined,
      description,
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error('Create Transaction Error:', error.message);
    res.status(500).json({ message: error.message || 'Server error creating transaction' });
  }
});

// @desc    Update a transaction
// @route   PUT /api/transactions/:id
// @access  Private
router.put('/:id', async (req, res) => {
  const { type, category, amount, date, description } = req.body;

  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Ensure transaction belongs to user
    if (transaction.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this transaction' });
    }

    // Update fields if provided
    transaction.type = type || transaction.type;
    transaction.category = category || transaction.category;
    transaction.amount = amount !== undefined ? Number(amount) : transaction.amount;
    transaction.date = date ? new Date(date) : transaction.date;
    transaction.description = description !== undefined ? description : transaction.description;

    const updatedTransaction = await transaction.save();
    res.json(updatedTransaction);
  } catch (error) {
    console.error('Update Transaction Error:', error.message);
    res.status(500).json({ message: error.message || 'Server error updating transaction' });
  }
});

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Ensure transaction belongs to user
    if (transaction.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to delete this transaction' });
    }

    await transaction.deleteOne();
    res.json({ message: 'Transaction deleted successfully', id: req.params.id });
  } catch (error) {
    console.error('Delete Transaction Error:', error.message);
    res.status(500).json({ message: 'Server error deleting transaction' });
  }
});

module.exports = router;
