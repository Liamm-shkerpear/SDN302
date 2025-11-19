const { createJWT, createRefreshToken } = require('../middleware/JWTAction');
const user = require('../models/userModel');
const bcrypt = require('bcryptjs');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        errorCode: 1,
        message: 'username and password are required'
      });
    }

    const userRecord = await user.findOne({ username });
    if (!userRecord) {
      return res.status(200).json({
        errorCode: 2,
        message: 'username does not exist'
      });
    }


    const isPasswordValid = await bcrypt.compare(password, userRecord.password);

    
    if (!isPasswordValid) {
      return res.status(200).json({
        errorCode: 3,
        message: 'Invalid password'
      });
    }

    const payload = {
      id:userRecord._id,
      username: userRecord.username,
    };

    const accessToken = createJWT(payload);
    const refreshToken = createRefreshToken(payload);

    if (!accessToken || !refreshToken) {
      return res.status(500).json({
        errorCode: 4,
        message: 'Failed to create tokens'
      });
    }  

    return res.status(200).json({
      errorCode: 0,
      message: 'Login successful',
      data: {
        id: userRecord._id,
        access_token: accessToken,
        refresh_token: refreshToken,
        username: userRecord.username,
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      errorCode: 5,
      message: 'An error occurred during login'
    });
  }
};

exports.apiRegister = async (req, res) => {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(203).json({
          errorCode: 1,
          message: 'All fields are required',
        });
      }

      const existingUser = await user.findOne({ username });
      if (existingUser) {
        return res.status(200).json({
          errorCode: 2,
          message: 'username already exists',
        });
      }


      const newUser = new user({
        username,
        password,
      });
      await newUser.save();

      return res.status(201).json({
        errorCode: 0,
        message: 'RegisterSuccess',
        data: {
          id: newUser._id,
          username: newUser.username,
        },
      });
  
  
};