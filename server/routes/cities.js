const express = require('express');
const Trip = require('../models/Trip');

const router = express.Router();

// Get city suggestions based on search query
router.get('/suggestions', async (req, res) => {
  try {
    const { q, type = 'origin' } = req.query;
    
    if (!q || q.length < 2) {
      return res.json([]);
    }

    const field = type === 'origin' ? 'origin.city' : 'destination.city';
    
    // Get unique cities that match the query
    const cities = await Trip.aggregate([
      {
        $match: {
          [field]: { $regex: q, $options: 'i' },
          status: 'active'
        }
      },
      {
        $group: {
          _id: type === 'origin' ? '$origin' : '$destination',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      },
      {
        $project: {
          city: '$_id.city',
          airport: '$_id.airport',
          station: '$_id.station',
          code: '$_id.code',
          count: 1
        }
      }
    ]);

    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching city suggestions', error: error.message });
  }
});

// Get popular cities
router.get('/popular', async (req, res) => {
  try {
    const { type = 'both' } = req.query;
    
    let matchConditions = [];
    
    if (type === 'origin' || type === 'both') {
      matchConditions.push({
        $group: {
          _id: '$origin',
          count: { $sum: 1 },
          type: { $literal: 'origin' }
        }
      });
    }
    
    if (type === 'destination' || type === 'both') {
      matchConditions.push({
        $group: {
          _id: '$destination',
          count: { $sum: 1 },
          type: { $literal: 'destination' }
        }
      });
    }

    const popularCities = await Trip.aggregate([
      { $match: { status: 'active' } },
      {
        $facet: {
          origins: [
            {
              $group: {
                _id: '$origin',
                count: { $sum: 1 }
              }
            }
          ],
          destinations: [
            {
              $group: {
                _id: '$destination',
                count: { $sum: 1 }
              }
            }
          ]
        }
      },
      {
        $project: {
          cities: {
            $concatArrays: ['$origins', '$destinations']
          }
        }
      },
      { $unwind: '$cities' },
      {
        $group: {
          _id: '$cities._id.city',
          totalCount: { $sum: '$cities.count' },
          details: { $first: '$cities._id' }
        }
      },
      { $sort: { totalCount: -1 } },
      { $limit: 15 },
      {
        $project: {
          city: '$_id',
          airport: '$details.airport',
          station: '$details.station',
          code: '$details.code',
          count: '$totalCount'
        }
      }
    ]);

    res.json(popularCities);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching popular cities', error: error.message });
  }
});

module.exports = router;
