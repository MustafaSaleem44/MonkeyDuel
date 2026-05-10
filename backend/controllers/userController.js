import User from '../models/User.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
};

// @desc    Update user status (suspend/activate)
// @route   PUT /api/users/:id/status
// @access  Private/Admin
export const updateUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    if (user.role === 'Admin') {
      return res.status(400).json({ message: 'Cannot change status of Admin' });
    }
    user.isActive = !user.isActive;
    const updatedUser = await user.save();
    res.json({ _id: updatedUser._id, isActive: updatedUser.isActive, username: updatedUser.username });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Update user role
// @route   PUT /api/users/:id/role
// @access  Private/Admin
export const updateUserRole = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.role = req.body.role || user.role;
    const updatedUser = await user.save();
    res.json({ _id: updatedUser._id, role: updatedUser.role, username: updatedUser.username });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};
