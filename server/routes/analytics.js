const express = require('express');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const { getBookingAnalytics } = require('../controllers/bookingController');
const { getPriceTrends, getRouteStats } = require('../controllers/tripController');

const router = express.Router();

// Get booking analytics
router.get('/bookings', auth, adminAuth, getBookingAnalytics);

// Get price trends
router.get('/price-trends', getPriceTrends);

// Get route statistics
router.get('/route-stats', getRouteStats);

// Get revenue by transport type
router.get('/revenue-by-type', auth, adminAuth, async (req, res) => {
  try {
    const Booking = require('../models/Booking');
    
    const revenueByType = await Booking.aggregate([
      {
        $lookup: {
          from: 'trips',
          localField: 'trip',
          foreignField: '_id',
          as: 'tripDetails'
        }
      },
      { $unwind: '$tripDetails' },
      {
        $group: {
          _id: '$tripDetails.type',
          totalRevenue: { $sum: '$totalAmount' },
          totalBookings: { $sum: 1 },
          avgBookingValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    res.json(revenueByType);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching revenue analytics', error: error.message });
  }
});

module.exports = router;
