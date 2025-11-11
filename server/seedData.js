const mongoose = require('mongoose');
const Trip = require('./models/Trip');
const User = require('./models/User');
require('dotenv').config();

const sampleTrips = [
  {
    type: 'flight',
    operator: { name: 'Air India', code: 'AI-101' },
    origin: { city: 'Mumbai', airport: 'Chhatrapati Shivaji International', code: 'BOM' },
    destination: { city: 'Delhi', airport: 'Indira Gandhi International', code: 'DEL' },
    departure: { date: new Date('2024-12-15'), time: '06:00' },
    arrival: { date: new Date('2024-12-15'), time: '08:30' },
    duration: '2h 30m',
    price: { economy: 5500, business: 15000 },
    seats: { economy: { total: 150, available: 145 }, business: { total: 20, available: 18 } },
    amenities: ['WiFi', 'Meals', 'Entertainment'],
    status: 'active'
  },
  {
    type: 'train',
    operator: { name: 'Indian Railways', code: '12951' },
    origin: { city: 'Mumbai', station: 'Mumbai Central', code: 'MMCT' },
    destination: { city: 'Delhi', station: 'New Delhi', code: 'NDLS' },
    departure: { date: new Date('2024-12-15'), time: '16:25' },
    arrival: { date: new Date('2024-12-16'), time: '08:35' },
    duration: '16h 10m',
    price: { economy: 1200, business: 4500 },
    seats: { economy: { total: 200, available: 180 }, business: { total: 50, available: 45 } },
    amenities: ['AC', 'Meals', 'Bedding'],
    status: 'active'
  },
  {
    type: 'bus',
    operator: { name: 'RedBus Express', code: 'RB-201' },
    origin: { city: 'Bangalore', station: 'Majestic Bus Stand', code: 'BLR' },
    destination: { city: 'Chennai', station: 'CMBT', code: 'CHN' },
    departure: { date: new Date('2024-12-16'), time: '22:00' },
    arrival: { date: new Date('2024-12-17'), time: '06:30' },
    duration: '8h 30m',
    price: { economy: 800, business: 1500 },
    seats: { economy: { total: 40, available: 35 }, business: { total: 10, available: 8 } },
    amenities: ['AC', 'WiFi', 'Charging Points'],
    status: 'active'
  }
];

const createAdmin = async () => {
  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    const admin = new User({
      name: 'Admin User',
      email: 'admin@travelbooking.com',
      password: 'admin123',
      phone: '9999999999',
      role: 'admin'
    });
    await admin.save();
    console.log('✅ Admin user created');
    console.log('Email: admin@travelbooking.com');
    console.log('Password: admin123');
  } else {
    console.log('✅ Admin user already exists');
  }
};

const createSampleUser = async () => {
  const userExists = await User.findOne({ email: 'user@example.com' });
  if (!userExists) {
    const user = new User({
      name: 'Sample User',
      email: 'user@example.com',
      password: 'user123',
      phone: '9876543210',
      role: 'user'
    });
    await user.save();
    console.log('✅ Sample user created');
    console.log('Email: user@example.com');
    console.log('Password: user123');
  } else {
    console.log('✅ Sample user already exists');
  }
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🚀 Connected to MongoDB');

    // Clear existing data
    await Trip.deleteMany({});
    console.log('🗑️  Cleared existing trips');

    // Create sample trips
    await Trip.insertMany(sampleTrips);
    console.log('✅ Sample trips created');

    // Create users
    await createAdmin();
    await createSampleUser();

    console.log('🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
