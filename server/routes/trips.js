const express = require('express');
const Trip = require('../models/Trip');
const moment = require('moment');

const router = express.Router();

// Search trips
router.get('/search', async (req, res) => {
  try {
    const { origin, destination, date, type, passengers = 1 } = req.query;

    if (!origin || !destination || !date) {
      return res.status(400).json({ message: 'Origin, destination, and date are required' });
    }

    const searchDate = moment(date).startOf('day');
    const nextDay = moment(date).add(1, 'day').startOf('day');

    let query = {
      'origin.city': new RegExp(origin, 'i'),
      'destination.city': new RegExp(destination, 'i'),
      'departure.date': {
        $gte: searchDate.toDate(),
        $lt: nextDay.toDate()
      },
      status: 'active'
    };

    if (type && type !== 'all') {
      query.type = type;
    }

    const trips = await Trip.find(query).sort({ 'departure.time': 1 });

    // Filter trips with available seats
    const availableTrips = trips.filter(trip => {
      const economyAvailable = trip.seats?.economy?.available || 0;
      const businessAvailable = trip.seats?.business?.available || 0;
      const firstAvailable = trip.seats?.first?.available || 0;
      
      return (economyAvailable + businessAvailable + firstAvailable) >= parseInt(passengers);
    });

    res.json(availableTrips);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get trip by ID
router.get('/:id', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get popular destinations
router.get('/destinations/popular', async (req, res) => {
  try {
    const destinations = await Trip.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$destination.city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.json(destinations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
