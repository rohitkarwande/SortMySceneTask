const Reservation = require('../models/Reservation');
const Seat = require('../models/Seat');

const cleanupExpiredReservations = async () => {
  try {
    const now = new Date();
    
    // Find reservations where expiresAt is in the past
    const expiredReservations = await Reservation.find({ expiresAt: { $lt: now } });

    for (const reservation of expiredReservations) {
      // Revert seats back to available
      await Seat.updateMany(
        { 
          eventId: reservation.eventId, 
          seatNumber: { $in: reservation.seatNumbers },
          status: 'reserved'
        },
        { $set: { status: 'available' } }
      );
      
      // Delete the reservation record
      await Reservation.deleteOne({ _id: reservation._id });
    }
    
    if (expiredReservations.length > 0) {
      console.log(`Cleaned up ${expiredReservations.length} expired reservation(s).`);
    }
  } catch (error) {
    console.error('Cleanup service error:', error);
  }
};

const startCleanupService = () => {
  // Run the cleanup job every 1 minute
  setInterval(cleanupExpiredReservations, 60 * 1000);
  console.log('Reservation cleanup service started.');
};

module.exports = startCleanupService;
