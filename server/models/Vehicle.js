const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, unique: true, uppercase: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', default: null },
    type: { type: String, enum: ['bus', 'minibus', 'van'], default: 'bus' },
    capacity: { type: Number, default: 40 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
