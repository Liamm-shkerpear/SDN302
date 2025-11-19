const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const mongoose = require('mongoose');
const passport = require('passport');
const sessionConfig = require('./config/sessionConfig');
const User = require('./models/user'); // Model đã tích hợp passport-local-mongoose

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

// Middleware setup
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Session middleware (phải trước passport)
app.use(session(sessionConfig));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Passport config
passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routers
const articleRouter = require('./routes/articleRouter');
const commentRouter = require('./routes/commentRouter');
const userRouter = require('./routes/userRouter');

app.use('/articles', articleRouter);
app.use('/comments', commentRouter);
app.use('/users', userRouter);

// Test insert sample article (chỉ insert 1 lần)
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
