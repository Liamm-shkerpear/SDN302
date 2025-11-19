require('dotenv').config();

const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const FacebookStrategy = require('passport-facebook').Strategy;
const createError = require('http-errors');


const port = 3443;

const url = 'mongodb://localhost:27017';
const dbname = 'newspapers';

mongoose.connect(`${url}/${dbname}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log("✅ Connected to MongoDB");
}).catch(err => {
    console.error("❌ MongoDB connection error:", err);
});

require('./config/jwtConfig');

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((obj, done) => {
    done(null, obj);
});

passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_CLIENT_ID,
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    callbackURL: `https://localhost:${port}/auth/facebook/callback`,
    profileFields: ['id', 'displayName', 'photos', 'emails']
  },
  (accessToken, refreshToken, profile, done) => {
    console.log('✅ Facebook OAuth 2.0 Success!');
    console.log('Access Token:', accessToken);
    console.log('Profile (Facebook):', profile);

    return done(null, profile);
  }
));


app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(session({
    secret: 'your_strong_secret_key_for_session',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: true, httpOnly: true }
}));

app.use(passport.initialize());
app.use(passport.session());

app.use(express.static(path.join(__dirname, 'public')));

const articleRouter = require('./routes/articleRouter');
const commentRouter = require('./routes/commentRouter');
const userRouter = require('./routes/userRouter');

app.use('/articles', articleRouter);
app.use('/comments', commentRouter);
app.use('/users', userRouter);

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
        if (err.code === 11000) {
            console.warn('⚠️ Sample article might already exist, skipping insert.');
        } else {
            console.error('❌ Error saving article:', err.message);
        }
    });

app.get('/auth/facebook',
  passport.authenticate('facebook')
);

app.get('/auth/facebook/callback',
  passport.authenticate('facebook', { failureRedirect: '/login' }),
  (req, res) => {
    res.redirect('/');
  }
);

app.get('/', (req, res) => {
    if (req.isAuthenticated()) {
        res.send(`
            <h1>Welcome, ${req.user.displayName || req.user.id}!</h1>
<p>You have successfully logged in with Facebook.</p>
            <p>Your Facebook ID: ${req.user.id}</p>
            <p><a href="/logout">Logout</a></p>
            <h2>User Profile Data:</h2>
            <pre>${JSON.stringify(req.user, null, 2)}</pre>
        `);
    } else {
        res.send('<h1>Welcome to your application!</h1><p><a href="/auth/facebook">Login with Facebook</a></p>');
    }
});

app.get('/logout', (req, res, next) => {
    req.logout(function(err) {
        if (err) { return next(err); }
        res.redirect('/');
    });
});

app.get('/login', (req, res) => {
    res.send('<h1>Login Failed!</h1><p>Something went wrong during Facebook authentication.</p><p><a href="/">Try again</a></p>');
});


app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.send('Error Page: ' + res.locals.message);
});

module.exports = app;