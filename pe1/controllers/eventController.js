const Event = require('../models/eventModel');

// Tạo event mới
exports.createEvent = async (req, res) => {
  try {
    const { name, description, date, location, capacity } = req.body;

    // Validate dữ liệu
    if (!name || !description || !date || !location || !capacity) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newEvent = new Event({
      name,
      description,
      date: new Date(date),
      location,
      capacity: parseInt(capacity)
    });

    await newEvent.save();
    res.status(201).json({ message: 'Event created successfully', event: newEvent });
  } catch (error) {
    res.status(500).json({ message: 'Error creating event', error: error.message });
  }
};

// Cập nhật event
exports.updateEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { name, description, date, location, capacity } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      eventId,
      {
        name: name || event.name,
        description: description || event.description,
        date: date ? new Date(date) : event.date,
        location: location || event.location,
        capacity: capacity ? parseInt(capacity) : event.capacity
      },
      { new: true }
    );

    res.json({ message: 'Event updated successfully', event: updatedEvent });
  } catch (error) {
    res.status(500).json({ message: 'Error updating event', error: error.message });
  }
};

// Xóa event
exports.deleteEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    await Event.findByIdAndDelete(eventId);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting event', error: error.message });
  }
};

// Lấy tất cả events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching events', error: error.message });
  }
};

// Lấy event theo ID
exports.getEventById = async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching event', error: error.message });
  }
}; 