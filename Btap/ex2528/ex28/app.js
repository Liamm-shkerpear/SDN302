require('dotenv').config(); // Tải biến môi trường từ .env

const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const passport = require('passport');

// ✅ Cấu hình Passport dùng JWT
require('./config/jwtConfig');

const port = 3000;
const url = 'mongodb://localhost:27017';
const dbname = 'newspapers';

// Kết nối MongoDB
mongoose.connect(`${url}/${dbname}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log("✅ Connected to MongoDB");
}).catch(err => {
    console.error("❌ MongoDB connection error:", err);
});

// Middleware
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ✅ Khởi tạo Passport (KHÔNG dùng session)
app.use(passport.initialize());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routers
const articleRouter = require('./routes/articleRouter');
const commentRouter = require('./routes/commentRouter');
const userRouter = require('./routes/userRouter');
const uploadRouter = require('./routes/uploadRouter');

app.use('/articles', articleRouter);
app.use('/comments', commentRouter);
app.use('/users', userRouter);
app.use('/imageUpload', uploadRouter);

app.use('/images', express.static('public/images'));

// Test insert sample article (chỉ nên dùng 1 lần)
const Article = require('./models/article');
const newArticle = new Article({
    title: 'Short News',
    text: 'Paris is known for its iconic landmarks like the Eiffel tower and Louvre ...',
    tags: ['News']
});

newArticle.save()
    .then(doc => {
        console.log('📝 Sample article saved:', doc.title);
    })
    .catch(err => {
        console.error('❌ Error saving article:', err);
    });

// Start server
app.listen(port, () => {
    console.log(`🚀 Server is running at http://localhost:${port}`);
});

module.exports = app;