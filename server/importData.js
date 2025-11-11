const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const User = require('./models/User');
const Trip = require('./models/Trip');
const Booking = require('./models/Booking');
require('dotenv').config();

const importData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🚀 Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Trip.deleteMany({});
    await Booking.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Read JSON files
    const usersData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'users.json'), 'utf8'));
    const tripsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'trips.json'), 'utf8'));
    const bookingsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'bookings.json'), 'utf8'));

    // Import Users
    const users = await User.insertMany(usersData);
    console.log('✅ Users imported:', users.length);

    // Import Trips
    const trips = await Trip.insertMany(tripsData);
    console.log('✅ Trips imported:', trips.length);

    // Update bookings with actual user and trip IDs
    const updatedBookingsData = bookingsData.map((booking, index) => {
      const userIndex = index % users.length; // Distribute bookings among users
      const tripIndex = index % trips.length; // Distribute bookings among trips
      
      return {
        ...booking,
        user: users[userIndex]._id,
        trip: trips[tripIndex]._id
      };
    });

    // Import Bookings
    const bookings = await Booking.insertMany(updatedBookingsData);
    console.log('✅ Bookings imported:', bookings.length);

    console.log('\n🎉 Data import completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`Users: ${users.length}`);
    console.log(`Trips: ${trips.length}`);
    console.log(`Bookings: ${bookings.length}`);
    
    console.log('\n🔐 Test Login Credentials:');
    console.log('Admin: admin@travelbooking.com / admin123');
    console.log('User: john@example.com / user123');
    console.log('(All users have password: user123)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error importing data:', error);
    process.exit(1);
  }
};

importData();
