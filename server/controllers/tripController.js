const Trip = require('../models/Trip');
const moment = require('moment');

// Get trip suggestions based on user history
const getTripSuggestions = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get user's booking history to suggest similar trips
    const userBookings = await Booking.find({ user: userId })
      .populate('trip')
      .limit(5);
    
    if (userBookings.length === 0) {
      // Return popular destinations if no history
      const popularTrips = await Trip.find({ status: 'active' })
        .sort({ 'seats.economy.available': -1 })
        .limit(10);
      
      return res.json(popularTrips);
    }

    // Get destinations user has visited
    const visitedCities = userBookings.map(booking => booking.trip.destination.city);
    
    // Suggest trips from visited cities
    const suggestions = await Trip.find({
      'origin.city': { $in: visitedCities },
      status: 'active',
      'departure.date': { $gte: new Date() }
    }).limit(10);

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching suggestions', error: error.message });
  }
};

// Get price trends for a route
const getPriceTrends = async (req, res) => {
  try {
    const { origin, destination, days = 30 } = req.query;
    
    const startDate = moment().toDate();
    const endDate = moment().add(days, 'days').toDate();
    
    const trips = await Trip.find({
      'origin.city': new RegExp(origin, 'i'),
      'destination.city': new RegExp(destination, 'i'),
      'departure.date': { $gte: startDate, $lte: endDate },
      status: 'active'
    }).sort({ 'departure.date': 1 });

    const priceTrends = trips.map(trip => ({
      date: trip.departure.date,
      price: Math.min(
        trip.price.economy || Infinity,
        trip.price.business || Infinity,
        trip.price.first || Infinity
      ),
      type: trip.type
    }));

    res.json(priceTrends);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching price trends', error: error.message });
  }
};

// Get route statistics
const getRouteStats = async (req, res) => {
  try {
    const routeStats = await Trip.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: {
            origin: '$origin.city',
            destination: '$destination.city'
          },
          count: { $sum: 1 },
          avgPrice: { $avg: '$price.economy' },
          types: { $addToSet: '$type' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]);

    res.json(routeStats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching route stats', error: error.message });
  }
};

module.exports = {
  getTripSuggestions,
  getPriceTrends,
  getRouteStats
};
