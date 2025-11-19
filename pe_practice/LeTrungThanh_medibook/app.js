require('dotenv').config();
const express = require('express');
const connectDB = require('./config/database');

const app = express();
app.use(express.json());

connectDB();

app.use('/auth', require('./routes/authRoutes'));
//app.use('/users', require('./routes/userRoutes'));
//app.use('/appointments', require('./routes/appointmentRoutes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));