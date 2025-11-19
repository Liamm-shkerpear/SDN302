const express = require('express');
const router = express.Router();
const eventCtrl = require('../controllers/eventController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Routes cho admin
router.post('/', verifyToken, requireRole('admin'), eventCtrl.createEvent);
router.put('/:eventId', verifyToken, requireRole('admin'), eventCtrl.updateEvent);
router.delete('/:eventId', verifyToken, requireRole('admin'), eventCtrl.deleteEvent);

// Routes cho tất cả user đã đăng nhập
router.get('/', verifyToken, eventCtrl.getAllEvents);
router.get('/:eventId', verifyToken, eventCtrl.getEventById);

module.exports = router; 