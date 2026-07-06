const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
});

const routeSchema = new mongoose.Schema(
  {
    routeName: { type: String, required: true, trim: true },
    routeNumber: { type: String, required: true, unique: true },
    stops: [stopSchema],
    timings: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Route', routeSchema);
