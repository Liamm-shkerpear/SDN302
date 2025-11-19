var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;
var User = require('../models/user');
var JwtStrategy = require('passport-jwt').Strategy;
var ExtractJwt = require('passport-jwt').ExtractJwt;
var jwt = require('jsonwebtoken');
require('dotenv').config();

var opts = {};
opts.jwtFromRequest = ExtractJwt.fromAuthHeaderAsBearerToken();
opts.secretOrKey = process.env.JWT_SECRET;

exports.jwtPassport = passport.use(new JwtStrategy(opts, (jwt_payload, done) => {
    console.log("JWT Payload : ", jwt_payload);
    User.findOne({
        _id: jwt_payload._id
    }, (err, user) => {
        if (err) {
            return done(err, false);
        } else if (user) {
            return done(null, user);
        } else {
            return done(null, false);
        }
    });
}));
exports.verifyUser = function (req, res, next) {
    var token = req.body.token ||
                req.query.token ||
                req.headers['x-access-token'] ||
                (req.headers.authorization && req.headers.authorization.split(" ")[0] === "Bearer"
                    ? req.headers.authorization.split(" ")[1]
                    : null);

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, function (err, decoded) {
            if (err) {
                const error = new Error('You are not authenticated!');
                error.status = 401;
                return next(error);
            } else {
                req.decoded = decoded;
                next();
            }
        });
    } else {
        const error = new Error('No token provided!');
        error.status = 403;
        return next(error);
    }
};