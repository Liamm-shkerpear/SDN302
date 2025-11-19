const Appointment = require("../models/appointMent");
const Doctor = require("../models/doctorModel");

exports.bookAppointment = async (req, res) => {
  const { doctorId, timeSlot } = req.body;
  const userId = req.user.id;

  // Kiểm tra bác sĩ có timeSlot này không
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.availableTimeSlots.includes(timeSlot)) {
    return res.status(400).json({ message: 'Time slot not available' });
  }

  // Kiểm tra đã có appointment với doctorId và timeSlot này chưa
  const existing = await Appointment.findOne({ doctorId, timeSlot });
  if (existing) {
    return res.status(400).json({ message: 'This time slot has already been booked.' });
  }
   // Kiểm tra user đã đặt lịch ở timeSlot này với bất kỳ bác sĩ nào chưa
  const userExisting = await Appointment.findOne({ userId, timeSlot });
  if (userExisting) {
    return res.status(400).json({ message: 'You have already booked an appointment at this time slot.' });
  }

  const appointment = new Appointment({ userId, doctorId, timeSlot });
  await appointment.save();
  res.json({ message: 'Appointment booked successfully' });
};

exports.getAllApointments = async(req,res) =>{
  try {
    const apointments = await Appointment.find({})
    .populate('userId', 'username')
    .populate('doctorId', 'name specialization');;
    res.status(200).json(apointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching Appointment', error });
  }
}

exports.searchAppointmentsByDate = async (req, res) => {
  const { start, end } = req.query;

  if (new Date(start) >= new Date(end)) {
    return res.status(400).json({ message: 'Invalid date range' });
  }

  const appointments = await Appointment.find({
    createdAt: { $gte: new Date(start), $lte: new Date(end) },
  });
  res.json(appointments);
};