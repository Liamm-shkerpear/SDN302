const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const url = `${process.env.MONGO_URL}/${process.env.DB_NAME}`;
    await mongoose.connect(url, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;