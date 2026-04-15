const MenuItem = require('../models/MenuItem');
const path = require('path');
const fs = require('fs');

/**
 * @route   GET /api/menu
 * @desc    Get all menu items with optional category filter and search
 * @access  Public
 */
const getMenuItems = async (req, res) => {
  try {
    const { category, search, available } = req.query;
    const filter = {};

    if (category && category !== 'all') {
      filter.category = category;
    }
    if (available === 'true') {
      filter.isAvailable = true;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const items = await MenuItem.find(filter)
      .populate('category', 'name slug icon')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/menu/:id
 * @desc    Get single menu item
 * @access  Public
 */
const getMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate(
      'category',
      'name slug icon'
    );
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: 'Menu item not found' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   POST /api/menu
 * @desc    Create a new menu item (admin)
 * @access  Private
 */
const createMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, isAvailable, isFeatured, tags, preparationTime, calories } =
      req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, price and category are required',
      });
    }

    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : '';

    const item = await MenuItem.create({
      name,
      description,
      price: Number(price),
      category,
      image: imageUrl,
      isAvailable: isAvailable !== undefined ? isAvailable === 'true' || isAvailable === true : true,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
      preparationTime: preparationTime ? Number(preparationTime) : 15,
      calories: calories ? Number(calories) : null,
    });

    const populated = await item.populate('category', 'name slug icon');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   PUT /api/menu/:id
 * @desc    Update a menu item (admin)
 * @access  Private
 */
const updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const { name, description, price, category, isAvailable, isFeatured, tags, preparationTime, calories } =
      req.body;

    // If a new image is uploaded, delete the old one
    if (req.file && item.image) {
      const oldPath = path.join(__dirname, '..', item.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const updates = {
      name: name || item.name,
      description: description || item.description,
      price: price !== undefined ? Number(price) : item.price,
      category: category || item.category,
      image: req.file ? `/uploads/${req.file.filename}` : item.image,
      isAvailable: isAvailable !== undefined
        ? isAvailable === 'true' || isAvailable === true
        : item.isAvailable,
      isFeatured: isFeatured !== undefined
        ? isFeatured === 'true' || isFeatured === true
        : item.isFeatured,
      tags: tags
        ? Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())
        : item.tags,
      preparationTime: preparationTime ? Number(preparationTime) : item.preparationTime,
      calories: calories ? Number(calories) : item.calories,
    };

    const updated = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug icon');

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   DELETE /api/menu/:id
 * @desc    Delete a menu item (admin)
 * @access  Private
 */
const deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Delete associated image file
    if (item.image) {
      const imgPath = path.join(__dirname, '..', item.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await item.deleteOne();
    res.json({ success: true, message: 'Menu item deleted successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   PATCH /api/menu/:id/availability
 * @desc    Toggle availability of a menu item (admin)
 * @access  Private
 */
const toggleAvailability = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    item.isAvailable = !item.isAvailable;
    await item.save();

    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability,
};
