const Event = require('../models/Event');
const Seat = require('../models/Seat');

exports.getEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort({ dateTime: 1 }).lean();
    
    const eventsWithSeats = await Promise.all(events.map(async (event) => {
      const availableSeatsCount = await Seat.countDocuments({ 
        eventId: event._id, 
        status: 'available' 
      });
      return { ...event, availableSeats: availableSeatsCount };
    }));

    res.json({ success: true, data: eventsWithSeats });
  } catch (error) {
    next(error);
  }
};

exports.getEventDetails = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const seats = await Seat.find({ eventId: req.params.id }).sort({ seatNumber: 1 });
    res.json({
      success: true,
      data: {
        event,
        seats,
      },
    });
  } catch (error) {
    next(error);
  }
};
