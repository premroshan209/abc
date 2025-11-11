const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['flight', 'train', 'bus'],
    required: true
  },
  operator: {
    name: String,
    code: String,
    logo: String
  },
  origin: {
    city: { type: String, required: true },
    airport: String,
    station: String,
    code: String
  },
  destination: {
    city: { type: String, required: true },
    airport: String,
    station: String,
    code: String
  },
  departure: {
    date: { type: Date, required: true },
    time: { type: String, required: true }
  },
  arrival: {
    date: { type: Date, required: true },
    time: { type: String, required: true }
  },
  duration: String,
  price: {
    economy: Number,
    business: Number,
    first: Number
  },
  seats: {
    economy: {
      total: Number,
      available: Number
    },
    business: {
      total: Number,
      available: Number
    },
    first: {
      total: Number,
      available: Number
    }
  },
  amenities: [String],
  status: {
    type: String,
    enum: ['active', 'cancelled', 'delayed'],
    default: 'active'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Trip', tripSchema);
