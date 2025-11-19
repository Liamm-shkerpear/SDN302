//username: admin , password : 123



const User = require('../models/user');

/**
 * Tìm người dùng theo username
 * @param {string} username
 * @returns {Promise<User|null>}
 */
exports.findByUsername = async (username) => {
    return await User.findOne({ username });
};

/**
 * Đăng ký người dùng mới
 * @param {string} username
 * @param {string} password
 * @returns {Promise<User>}
 */
exports.create = async (username, password) => {
    const user = new User({ username });
    return await User.register(user, password); // Sử dụng phương thức từ passport-local-mongoose
};

/**
 * Kiểm tra mật khẩu hợp lệ
 * @param {User} user
 * @param {string} password
 * @returns {Promise<boolean>}
 */
exports.checkPassword = async (user, password) => {
    return await user.authenticate(password).then(result => result.user !== false);
};
