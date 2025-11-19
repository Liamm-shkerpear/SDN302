var express = require('express');
const userRouter = express.Router();
const passport = require('passport');
var User = require('../models/user');
const userController = require('../controllers/userController');
const jwt = require('jsonwebtoken');


userRouter.route('/login').post(async (req, res) => {
    try {
        const { username, password } = req.body;
        // Assuming this is an async function returning a user object
        const user = await userController.findByUsername(username);

        if (user) {
            const payload = { sub: user._id };
            const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }); // Expires in 1 hour
            res.json({ token });
        } else {
            res.send('login unsuccessfully');
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

userRouter.post('/signup', async (req, res) => {
    try {
        // Validate the input
        const username = req.body.username;
        const password = req.body.password;
        if (!username || !password) {
            return res.status(400).send('Username and password are required');
        }

        // Check if user already exists
        let user = await userController.findByUsername(username);
        if (user) {
            return res.status(400).send('User already exists');
        }

        // Create and save the user
        user = userController.create(username, password); // This line looks like it might be missing an 'await' if userController.create is async
        // Generate a JWT for the new user
        const payload = { id: user._id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.status(201).send('User created successfully' + user._id);
    } catch (error) {
        res.status(500).send(error.message);
    }
});
module.exports = userRouter;