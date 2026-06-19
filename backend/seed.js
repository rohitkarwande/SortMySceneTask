require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('./models/Event');
const Seat = require('./models/Seat');

mongoose.connect(process.env.MONGO_URI);

const seedData = async () => {
  try {
    await Event.deleteMany();
    await Seat.deleteMany();

    const eventsData = [
      { name: 'Tech Conference 2026', dateTime: new Date('2026-08-15T10:00:00Z'), venue: 'Grand Hall, SF', totalSeats: 100 },
      { name: 'Music Festival', dateTime: new Date('2026-09-01T18:00:00Z'), venue: 'Open Arena, NY', totalSeats: 100 },
      { name: 'Startup Pitch Day', dateTime: new Date('2026-07-20T09:00:00Z'), venue: 'Innovation Hub', totalSeats: 100 },
      { name: 'Art Exhibition', dateTime: new Date('2026-08-05T14:00:00Z'), venue: 'City Gallery', totalSeats: 100 },
      { name: 'Comedy Night', dateTime: new Date('2026-07-25T20:00:00Z'), venue: 'Laugh Club', totalSeats: 100 },
    ];

    const createdEvents = await Event.insertMany(eventsData);
    console.log('Events seeded');

    const seatsToInsert = [];
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

    for (const event of createdEvents) {
      for (const row of rows) {
        for (let i = 1; i <= 10; i++) {
          seatsToInsert.push({
            eventId: event._id,
            seatNumber: `${row}${i}`,
            status: 'available'
          });
        }
      }
    }

    await Seat.insertMany(seatsToInsert);
    console.log('Seats seeded');

    console.log('Data import success');
    process.exit();
  } catch (error) {
    console.error('Error with data import', error);
    process.exit(1);
  }
};

seedData();
