const express = require('express');
const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Create booking
router.post('/', auth, [
  body('tripId').notEmpty().withMessage('Trip ID is required'),
  body('passengers').isArray({ min: 1 }).withMessage('At least one passenger required'),
  body('seatClass').isIn(['economy', 'business', 'first']).withMessage('Valid seat class required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tripId, passengers, seatClass } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check seat availability
    const availableSeats = trip.seats[seatClass]?.available || 0;
    if (availableSeats < passengers.length) {
      return res.status(400).json({ message: 'Not enough seats available' });
    }

    // Generate booking ID
    const bookingId = 'TRV' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();

    // Calculate total amount
    const totalAmount = trip.price[seatClass] * passengers.length;

    const booking = new Booking({
      bookingId,
      user: req.user.userId,
      trip: tripId,
      passengers,
      seatClass,
      totalAmount
    });

    await booking.save();

    // Update seat availability
    trip.seats[seatClass].available -= passengers.length;
    await trip.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('trip')
      .populate('user', 'name email');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.userId })
      .populate('trip')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booking by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('trip')
      .populate('user', 'name email');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking or is admin
    if (booking.user._id.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel booking
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Restore seat availability
    const trip = await Trip.findById(booking.trip);
    trip.seats[booking.seatClass].available += booking.passengers.length;
    await trip.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
