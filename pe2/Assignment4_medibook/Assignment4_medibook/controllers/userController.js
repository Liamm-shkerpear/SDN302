const User = require('../models/userModel');
const Appointment = require('../models/appointMent');
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error });
  }
};
exports.deleteUser = async (req, res) => {
  const { userId } = req.params;

  // Kiểm tra user có tồn tại không
  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  // Kiểm tra user có appointment không
  const hasAppointments = await Appointment.exists({ userId: userId });
  if (hasAppointments) {
    return res.status(400).json({ message: 'Cannot delete users with existing appointments.' });
  }

  await User.findByIdAndDelete(userId);
  res.json({ message: 'User deleted successfully.' });
};