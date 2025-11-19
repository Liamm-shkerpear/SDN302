var express = require('express');
const userRouter = express.Router();
const passport = require('passport');
var User = require('../models/user');

// login endpoint
userRouter.get('/login', passport.authenticate('local'), (req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.json({ status: 'Login successfully', user: User });
});

// signup endpoint
userRouter.post('/signup', (req, res, next) => {
    console.log(req.body.username);
    console.log(req.body.password);
    User.register(new User({ username: req.body.username }),
        req.body.password, (err, user) => {
            if (err) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.json({ err: err });
            } else {
                passport.authenticate('local', { session: true })(req, res, () => {
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'application/json');
                    res.json({ success: true, status: 'Registration Successfull' });
                });
            }
        });
});

// Logout endpoint
userRouter.get('/logout', (req, res) => {
    req.logout(function(err) {
        if (err) { return next(err); }
        req.session.destroy((err) => {
            res.clearCookie('connect.sid');
            res.send('Logged out');
        });
    });
});

module.exports = userRouter;