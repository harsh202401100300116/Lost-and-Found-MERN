const express = require('express');
const router = express.Router();
const { Item } = require('../model');
const protect = require('../middleware/auth');

// POST /api/items → Add item (protected)
router.post('/', protect, async (req, res) => {
  const { itemName, description, type, location, date, contactInfo } = req.body;

  try {
    const item = await Item.create({
      itemName,
      description,
      type,
      location,
      date,
      contactInfo,
      postedBy: req.user.id,
    });
    res.status(201).json({ message: 'Item added successfully', item });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/items → View all items (protected)
router.get('/', protect, async (req, res) => {
  try {
    const items = await Item.find().populate('postedBy', 'name email').sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/items/search?name=xyz → Search by name (protected)
// IMPORTANT: This must come BEFORE /:id route
router.get('/search', protect, async (req, res) => {
  const { name } = req.query;

  try {
    const items = await Item.find({
      itemName: { $regex: name, $options: 'i' },
    }).populate('postedBy', 'name email');

    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/items/:id → View item by ID (protected)
router.get('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('postedBy', 'name email');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.status(200).json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/items/:id → Update item (protected, only owner)
router.put('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized: You can only update your own items' });
    }

    const updatedItem = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ message: 'Item updated successfully', item: updatedItem });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/items/:id → Delete item (protected, only owner)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized: You can only delete your own items' });
    }

    await Item.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
