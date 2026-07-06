const express = require('express');
const router = express.Router();
const { updateLocation, getLocation, getAllLiveVehicles, endTrip } = require('../controllers/locationController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/live', getAllLiveVehicles);
router.post('/update', protect, authorize('driver'), updateLocation);
router.post('/end-trip', protect, authorize('driver'), endTrip);
router.get('/:vehicleId', getLocation);

module.exports = router;
