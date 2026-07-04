const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all registered users (for task assignment dropdowns)
// @route   GET /api/users
// @access  Private
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('name email createdAt').sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

module.exports = { getUsers };
