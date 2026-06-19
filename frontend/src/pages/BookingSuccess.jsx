import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';


const BookingSuccess = () => {
  const location = useLocation();
  const { bookingData, eventName } = location.state || {};

  if (!bookingData) {
    return <Navigate to="/events" />;
  }

  return (
    <div className="success-page container">
      <div className="success-card">
        <div className="success-icon">
          <CheckCircle size={64} color="#10b981" />
        </div>
        <h2>Booking Confirmed!</h2>
        <p>Your tickets have been successfully booked.</p>

        <div className="booking-details-box">
          <div className="detail-row">
            <span className="label">Reference No:</span>
            <span className="value reference">{bookingData.referenceNumber}</span>
          </div>
          <div className="detail-row">
            <span className="label">Event:</span>
            <span className="value">{eventName}</span>
          </div>
          <div className="detail-row">
            <span className="label">Seats:</span>
            <span className="value">{bookingData.seatNumbers.join(', ')}</span>
          </div>
          <div className="detail-row">
            <span className="label">Date Booked:</span>
            <span className="value">{new Date(bookingData.bookingTime).toLocaleString()}</span>
          </div>
        </div>

        <Link to="/events" className="btn-primary">Browse More Events</Link>
      </div>
    </div>
  );
};

export default BookingSuccess;
