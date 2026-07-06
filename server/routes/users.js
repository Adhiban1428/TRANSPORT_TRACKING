const express = require('express');
const router = express.Router();
const { getUsers, getDrivers, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/', protect, authorize('admin'), getUsers);
router.get('/drivers', protect, authorize('admin'), getDrivers);
router.put('/:id', protect, authorize('admin'), updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
