const express = require('express');
const mongoose = require('mongoose');
const Food = require('../models/Food');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth); // every food route needs a logged in user

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  next();
});

// GET: my foods, soonest expiry first
router.get('/', async (req, res) => {
  try {
    res.json(await Food.find({ user: req.userId }).sort({ expiryDate: 1 }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET: one/all foods
router.get('/:id', async (req, res) => {
  try {
    const food = await Food.findOne({ _id: req.params.id, user: req.userId });
    if (!food) return res.status(404).json({ error: 'Food not found' });
    res.json(food);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST: create a food entry
router.post('/', async (req, res) => {
  try {
    const food = await Food.create({ ...req.body, user: req.userId });
    res.status(201).json(food);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT: update a food entry
router.put('/:id', async (req, res) => {
  try {
    const { user, _id, ...updates } = req.body; // can't change the owner
    const food = await Food.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!food) return res.status(404).json({ error: 'Food not found' });
    res.json(food);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE: an existing food entry
router.delete('/:id', async (req, res) => {
  try {
    const food = await Food.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!food) return res.status(404).json({ error: 'Food not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;