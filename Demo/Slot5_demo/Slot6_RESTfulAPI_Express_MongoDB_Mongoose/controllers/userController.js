const User = require('../models/User');

// Lấy danh sách user
exports.getUsers = async (req, res) => {
    const users = await User.find();
    res.json(users);
};

// Lấy thông tin user theo ID
exports.getUserById = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
};

// Thêm người dùng mới
exports.createUser = async (req, res) => {
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
};

// Cập nhật người dùng
exports.updateUser = async (req, res) => {
    const updatedUser = await User.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );
    res.json(updatedUser);
};

// Xóa người dùng
exports.deleteUser = async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.status(204).send();
};