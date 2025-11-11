const express = require('express');
const Trip = require('../models/Trip');
const Booking = require('../models/Booking');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Admin middleware
const adminAuth = async (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Get dashboard stats
router.get('/dashboard', auth, adminAuth, async (req, res) => {
  try {
    const totalTrips = await Trip.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalRevenue = await Booking.aggregate([
      { $match: { 'payment.status': 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('trip', 'origin destination type')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      stats: {
        totalTrips,
        totalBookings,
        totalUsers,
        totalRevenue: totalRevenue[0]?.total || 0
      },
      recentBookings
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all trips
router.get('/trips', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, type, status } = req.query;
    let query = {};
    
    if (type && type !== 'all') query.type = type;
    if (status && status !== 'all') query.status = status;

    const trips = await Trip.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Trip.countDocuments(query);

    res.json({
      trips,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new trip
router.post('/trips', auth, adminAuth, [
  body('type').isIn(['flight', 'train', 'bus']).withMessage('Valid transport type required'),
  body('origin.city').notEmpty().withMessage('Origin city required'),
  body('destination.city').notEmpty().withMessage('Destination city required'),
  body('departure.date').isISO8601().withMessage('Valid departure date required'),
  body('departure.time').notEmpty().withMessage('Departure time required'),
  body('arrival.date').isISO8601().withMessage('Valid arrival date required'),
  body('arrival.time').notEmpty().withMessage('Arrival time required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const trip = new Trip(req.body);
    await trip.save();

    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Error creating trip', error: error.message });
  }
});

// Update trip
router.put('/trips/:id', auth, adminAuth, async (req, res) => {
  try {
    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Error updating trip', error: error.message });
  }
});

// Delete trip
router.delete('/trips/:id', auth, adminAuth, async (req, res) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting trip' });
  }
});

// Get all bookings
router.get('/bookings', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    let query = {};
    
    if (status && status !== 'all') query.status = status;

    const bookings = await Booking.find(query)
      .populate('user', 'name email')
      .populate('trip', 'origin destination type departure')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const users = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments({ role: 'user' });

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
