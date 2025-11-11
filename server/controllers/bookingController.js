const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const User = require('../models/User');
const generateBookingId = require('../utils/generateBookingId');

// Get booking analytics
const getBookingAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const analytics = await Booking.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          avgBookingValue: { $avg: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics', error: error.message });
  }
};

// Send booking confirmation email (placeholder)
const sendBookingConfirmation = async (booking) => {
  // TODO: Implement email service integration
  console.log(`Booking confirmation email sent for booking ${booking.bookingId}`);
};

// Process refunds
const processRefund = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('user')
      .populate('trip');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    // Check if refund is allowed (e.g., 24 hours before departure)
    const departureTime = new Date(`${booking.trip.departure.date} ${booking.trip.departure.time}`);
    const now = new Date();
    const timeDiff = departureTime.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 3600);

    if (hoursDiff < 24) {
      return res.status(400).json({ message: 'Refund not allowed within 24 hours of departure' });
    }

    // Calculate refund amount (with cancellation charges)
    const cancellationCharges = booking.totalAmount * 0.1; // 10% cancellation charges
    const refundAmount = booking.totalAmount - cancellationCharges;

    // Update booking status
    booking.status = 'cancelled';
    booking.payment.status = 'refunded';
    booking.refund = {
      amount: refundAmount,
      charges: cancellationCharges,
      reason,
      processedAt: new Date()
    };

    await booking.save();

    // Restore seat availability
    const trip = await Trip.findById(booking.trip._id);
    trip.seats[booking.seatClass].available += booking.passengers.length;
    await trip.save();

    // TODO: Process actual refund through payment gateway

    res.json({
      message: 'Refund processed successfully',
      refundAmount,
      cancellationCharges,
      booking
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing refund', error: error.message });
  }
};

module.exports = {
  getBookingAnalytics,
  sendBookingConfirmation,
  processRefund
};
