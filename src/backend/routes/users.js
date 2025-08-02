const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserProfile,
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/auth');

// User profile routes
router.route('/profile').put(protect, updateUserProfile);

// Admin routes
router.route('/').get(protect, admin, getUsers);

router
  .route('/:id')
  .get(protect, admin, getUserById)
  .put(protect, admin, updateUser)
  .delete(protect, admin, deleteUser);

module.exports = router;