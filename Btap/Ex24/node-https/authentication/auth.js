const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('../models/user');

passport.use(new LocalStrategy(User.authenticate())); // Xác thực qua User model

passport.serializeUser((User, done) => {
  done(null, User._id);
});
passport.deserializeUser(async (_id, done) =>{
  try {
    const user = await User.findById(_id);
    done(null, user);
  } catch (error) {
    done(err, false);
  }
}
);

module.exports = passport;
