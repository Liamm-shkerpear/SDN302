const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const connectDB = require('./config/database');
const dotenv = require('dotenv');

// Load biến môi trường từ .env
dotenv.config();

// Kiểm tra biến môi trường
console.log('Environment variables:');
console.log('PORT:', process.env.PORT);
console.log('MONGO_URI:', process.env.MONGO_URI ? 'URI is set' : 'URI is not set');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Kết nối MongoDB
connectDB();

// Middleware xử lý JSON và form
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cho phép dùng PUT/DELETE qua form HTML
app.use(methodOverride('_method'));

// Static files (CSS, hình ảnh, JS frontend nếu có)
app.use(express.static(path.join(__dirname, 'public')));

// Thiết lập view engine là EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ROUTES — API (Assignment 1)
const quizRoutes = require('./routes/quizRoutes');
const questionRoutes = require('./routes/questionRoutes');
app.use('/api', quizRoutes);
app.use('/api', questionRoutes);

// ROUTES — UI (Assignment 2)
const quizUI = require('./routes/quizUI');
const questionUI = require('./routes/questionUI');
app.use('/quizzes', quizUI);
app.use('/questions', questionUI);

// Home Page Route
app.get('/', (req, res) => {
  res.render('home');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Application error:', err);
  res.status(500).render('error', {
    message: 'Lỗi ứng dụng',
    error: err.message
  });
});

// Khởi động server
app.listen(PORT, () => {
  console.log('=================================');
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('=================================');
});
