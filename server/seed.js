require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Route = require('./models/Route');
const Vehicle = require('./models/Vehicle');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Route.deleteMany({});
  await Vehicle.deleteMany({});

  const hashedAdmin = await bcrypt.hash('admin123', 10);
  const hashedDriver = await bcrypt.hash('driver123', 10);
  const hashedUser = await bcrypt.hash('user123', 10);

  const [admin, driver1, driver2, user1] = await User.insertMany([
    { name: 'Admin User', email: 'admin@demo.com', password: hashedAdmin, role: 'admin' },
    { name: 'Ravi Kumar', email: 'driver@demo.com', password: hashedDriver, role: 'driver' },
    { name: 'Priya Devi', email: 'driver2@demo.com', password: hashedDriver, role: 'driver' },
    { name: 'Demo User', email: 'user@demo.com', password: hashedUser, role: 'user' },
  ]);

  const [route1, route2] = await Route.insertMany([
    {
      routeName: 'City Center to Railway Station',
      routeNumber: 'R-01',
      timings: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
      stops: [
        { name: 'City Center', lat: 11.0168, lng: 76.9558 },
        { name: 'Town Hall', lat: 11.0200, lng: 76.9600 },
        { name: 'Market Square', lat: 11.0230, lng: 76.9650 },
        { name: 'Bus Stand', lat: 11.0260, lng: 76.9700 },
        { name: 'Railway Station', lat: 11.0300, lng: 76.9750 },
      ],
    },
    {
      routeName: 'Airport to Tech Park',
      routeNumber: 'R-02',
      timings: ['07:00', '09:00', '11:00', '13:00', '15:00', '17:00', '19:00'],
      stops: [
        { name: 'Airport', lat: 11.0100, lng: 76.9400 },
        { name: 'Hotel Zone', lat: 11.0130, lng: 76.9450 },
        { name: 'College Road', lat: 11.0160, lng: 76.9500 },
        { name: 'IT Hub', lat: 11.0190, lng: 76.9550 },
        { name: 'Tech Park', lat: 11.0220, lng: 76.9600 },
      ],
    },
  ]);

  await Vehicle.insertMany([
    { vehicleNumber: 'TN01AB1234', type: 'bus', capacity: 50, driverId: driver1._id, routeId: route1._id },
    { vehicleNumber: 'TN01CD5678', type: 'minibus', capacity: 25, driverId: driver2._id, routeId: route2._id },
    { vehicleNumber: 'TN01EF9012', type: 'bus', capacity: 50, driverId: null, routeId: route1._id },
  ]);

  console.log('✅ Seed complete!');
  console.log('Admin:  admin@demo.com  / admin123');
  console.log('Driver: driver@demo.com / driver123');
  console.log('User:   user@demo.com   / user123');
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
