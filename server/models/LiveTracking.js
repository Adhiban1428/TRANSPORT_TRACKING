const mongoose = require('mongoose');

const liveTrackingSchema = new mongoose.Schema(
  {
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true, unique: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    isOnTrip: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
  }
);

liveTrackingSchema.index({ vehicleId: 1 });

module.exports = mongoose.model('LiveTracking', liveTrackingSchema);
