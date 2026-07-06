const LiveTracking = require('../models/LiveTracking');
const Vehicle = require('../models/Vehicle');

exports.updateLocation = async (req, res) => {
  try {
    const { vehicleId, lat, lng, speed } = req.body;
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const tracking = await LiveTracking.findOneAndUpdate(
      { vehicleId },
      { lat, lng, speed: speed || 0, driverId: req.user._id, routeId: vehicle.routeId, isOnTrip: true, timestamp: Date.now() },
      { upsert: true, new: true }
    );
    res.json(tracking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getLocation = async (req, res) => {
  try {
    const tracking = await LiveTracking.findOne({ vehicleId: req.params.vehicleId })
      .populate('vehicleId', 'vehicleNumber type')
      .populate('routeId', 'routeName routeNumber');
    if (!tracking) return res.status(404).json({ message: 'No tracking data' });
    res.json(tracking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllLiveVehicles = async (req, res) => {
  try {
    const vehicles = await LiveTracking.find({ isOnTrip: true })
      .populate('vehicleId', 'vehicleNumber type')
      .populate('routeId', 'routeName routeNumber');
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.endTrip = async (req, res) => {
  try {
    await LiveTracking.findOneAndUpdate({ driverId: req.user._id }, { isOnTrip: false });
    res.json({ message: 'Trip ended' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
