exports.isAuthenticated_Session = async (req, res, next) => {
  try {
    if (req.session.userId) {
      next(); // Đã đăng nhập, cho phép đi tiếp
    } else {
      res.status(401).json({
        message: 'You are not authenticated. Please login or signup.',
        nextSteps: {
          login: '/users/login',
          signup: '/users/signup'
        }
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
}
