const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const Seat = require('../models/Seat');
const Event = require('../models/Event');

exports.reserveSeats = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { eventId, seatNumbers } = req.body;
    const userId = req.user._id;

    if (!eventId || !seatNumbers || seatNumbers.length === 0) {
      return res.status(400).json({ success: false, message: 'Missing eventId or seatNumbers' });
    }

    // 1. Check if the event exists
    const event = await Event.findById(eventId).session(session);
    if (!event) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // 2. Find seats and lock them for this transaction
    // The query locks the seats. We verify they exist and are 'available'.
    const seats = await Seat.find({
      eventId,
      seatNumber: { $in: seatNumbers },
      status: 'available'
    }).session(session);

    if (seats.length !== seatNumbers.length) {
      await session.abortTransaction();
      return res.status(400).json({ 
        success: false, 
        message: 'One or more selected seats are already reserved or booked, or do not exist.' 
      });
    }

    // 3. Update seats to 'reserved'
    const seatIds = seats.map(seat => seat._id);
    await Seat.updateMany(
      { _id: { $in: seatIds } },
      { $set: { status: 'reserved' } },
      { session }
    );

    // 4. Create Reservation
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
    const [reservation] = await Reservation.create([{
      userId,
      eventId,
      seatNumbers,
      expiresAt
    }], { session });

    await session.commitTransaction();
    res.status(201).json({
      success: true,
      data: reservation
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

exports.confirmBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { reservationId } = req.body;
    const userId = req.user._id;

    // 1. Verify reservation exists and belongs to user
    const reservation = await Reservation.findOne({
      _id: reservationId,
      userId
    }).session(session);

    if (!reservation) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Reservation not found or expired' });
    }

    if (new Date() > reservation.expiresAt) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'Reservation has expired' });
    }

    // 2. Convert seats from 'reserved' to 'booked'
    await Seat.updateMany(
      { 
        eventId: reservation.eventId, 
        seatNumber: { $in: reservation.seatNumbers },
        status: 'reserved'
      },
      { $set: { status: 'booked' } },
      { session }
    );

    // 3. Remove reservation record (booking is confirmed)
    await Reservation.deleteOne({ _id: reservationId }).session(session);

    await session.commitTransaction();

    res.json({
      success: true,
      message: 'Booking confirmed successfully',
      data: {
        eventId: reservation.eventId,
        seatNumbers: reservation.seatNumbers,
        bookingTime: new Date(),
        referenceNumber: `BKG-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
      }
    });

  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};
