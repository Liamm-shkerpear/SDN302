const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const doctorSchema = new mongoose.Schema({
  name: String,
  specialization: String,
  availableTimeSlots: [String],
  createdAt: { type: Date, default: Date.now },
});

const Doctor = mongoose.model('Doctor', doctorSchema);

module.exports = Doctor;