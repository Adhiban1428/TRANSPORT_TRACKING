const express = require('express');
const router = express.Router();
const { getVehicles, createVehicle, updateVehicle, deleteVehicle, getDriverVehicle } = require('../controllers/vehicleController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/', protect, getVehicles);
router.get('/my-vehicle', protect, authorize('driver'), getDriverVehicle);
router.post('/', protect, authorize('admin'), createVehicle);
router.put('/:id', protect, authorize('admin'), updateVehicle);
router.delete('/:id', protect, authorize('admin'), deleteVehicle);

module.exports = router;
