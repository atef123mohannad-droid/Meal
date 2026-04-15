const express = require('express');
const router = express.Router();
const { submitContact, getContacts, markAsRead } = require('../controllers/contactController');
const { protect } = require('../middleware/auth');

// Public — submit contact form
router.post('/', submitContact);

// Admin protected
router.get('/', protect, getContacts);
router.patch('/:id/read', protect, markAsRead);

module.exports = router;
