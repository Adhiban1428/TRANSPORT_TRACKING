const LiveTracking = require('../models/LiveTracking');

const setupSocket = (io) => {
  const activeDrivers = new Map();

  io.on('connection', (socket) => {
    socket.on('joinRoom', ({ vehicleId }) => {
      socket.join(`vehicle_${vehicleId}`);
    });

    socket.on('driverConnect', ({ vehicleId, driverId }) => {
      activeDrivers.set(socket.id, { vehicleId, driverId });
      socket.join('drivers');
      io.emit('driversOnline', activeDrivers.size);
    });

    socket.on('locationUpdate', async ({ vehicleId, lat, lng, speed, routeId }) => {
      try {
        await LiveTracking.findOneAndUpdate(
          { vehicleId },
          { lat, lng, speed: speed || 0, routeId, isOnTrip: true, timestamp: Date.now() },
          { upsert: true, new: true }
        );

        io.emit('receiveLocation', { vehicleId, lat, lng, speed, routeId, timestamp: Date.now() });
      } catch (err) {
        socket.emit('error', { message: 'Location update failed' });
      }
    });

    socket.on('tripEnded', async ({ vehicleId }) => {
      try {
        await LiveTracking.findOneAndUpdate({ vehicleId }, { isOnTrip: false });
        io.emit('vehicleOffline', { vehicleId });
      } catch (err) {}
    });

    socket.on('disconnect', () => {
      const driver = activeDrivers.get(socket.id);
      if (driver) {
        activeDrivers.delete(socket.id);
        io.emit('vehicleOffline', { vehicleId: driver.vehicleId });
        io.emit('driversOnline', activeDrivers.size);
      }
    });
  });
};

module.exports = setupSocket;
