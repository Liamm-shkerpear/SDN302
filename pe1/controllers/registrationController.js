const Registration = require('../models/registrationModel');
const Event = require('../models/eventModel');

exports.registerEvent = async (req, res) => {
  const { eventId } = req.body;
  const studentId = req.user.id;

  const event = await Event.findById(eventId);
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const count = await Registration.countDocuments({ eventId });
  if (count >= event.capacity)
    return res.status(400).json({ message: 'Event is full' });

  const alreadyRegistered = await Registration.findOne({ studentId, eventId });
  if (alreadyRegistered)
    return res.status(400).json({ message: 'Already registered' });

  const reg = new Registration({ studentId, eventId });
  await reg.save();
  res.json({ message: 'Registered successfully' });
};

exports.unregisterEvent = async (req, res) => {
  const registration = await Registration.findById(req.params.registrationId);
  if (!registration) return res.status(404).json({ message: 'Registration not found' });

  if (registration.studentId.toString() !== req.user.id)
    return res.status(403).json({ message: 'Not your registration' });

  await Registration.findByIdAndDelete(req.params.registrationId);
  res.json({ message: 'Unregistered successfully' });
};

exports.listRegistrations = async (req, res) => {
  const regs = await Registration.find()
    .populate('studentId', 'username')
    .populate('eventId', 'name');
  if (regs.length === 0) return res.json({ message: 'No registrations found' });
  res.json(regs);
};

exports.getRegistrationsByDate = async (req, res) => {
  const { start, end } = req.query;
  const startDate = new Date(start);
  const endDate = new Date(end);

  if (startDate > endDate)
    return res.status(400).json({ message: 'Start date must be before end date' });

  const regs = await Registration.find({
    registrationDate: { $gte: startDate, $lte: endDate }
  })
    .populate('studentId', 'username')
    .populate('eventId', 'name');

  res.json(regs);
};