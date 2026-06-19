const express = require('express');
const { body } = require('express-validator');
const { register, login } = require('../controllers/authController');
const { getEvents, getEventDetails } = require('../controllers/eventController');
const { reserveSeats, confirmBooking } = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Auth Routes
router.post(
  '/register',
  [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 })
  ],
  register
);

router.post('/login', login);

// Event Routes
router.get('/events', getEvents);
router.get('/events/:id', getEventDetails);

// Reservation & Booking Routes
router.post('/reserve', protect, reserveSeats);
router.post('/bookings', protect, confirmBooking);

module.exports = router;
