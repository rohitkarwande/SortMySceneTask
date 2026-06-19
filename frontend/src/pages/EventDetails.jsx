import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import SeatGrid from '../components/SeatGrid';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import CountdownTimer from '../components/CountdownTimer';
import { useReservation } from '../context/ReservationContext';


const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { reservation, initiateReservation, clearReservation } = useReservation();
  
  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchEventData = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.data.event);
      setSeats(data.data.seats);
    } catch (err) {
      setError('Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
    // Refresh data every 10 seconds to keep seat map semi-real-time
    const interval = setInterval(fetchEventData, 10000);
    return () => clearInterval(interval);
  }, [id]);

  const handleToggleSeat = (seatNumber) => {
    if (reservation) return; // Cannot change seats once reservation started

    setSelectedSeats(prev => {
      if (prev.includes(seatNumber)) {
        return prev.filter(s => s !== seatNumber);
      } else {
        return [...prev, seatNumber];
      }
    });
  };

  const handleReserve = async () => {
    if (selectedSeats.length === 0) return;
    
    setActionLoading(true);
    setError('');
    
    try {
      const { data } = await api.post('/reserve', {
        eventId: id,
        seatNumbers: selectedSeats
      });
      
      initiateReservation(data.data);
      await fetchEventData(); // refresh seats
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reserve seats. They might have been taken.');
      await fetchEventData(); // refresh to show updated state
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!reservation) return;
    
    setActionLoading(true);
    setError('');

    try {
      const { data } = await api.post('/bookings', {
        reservationId: reservation._id
      });
      
      clearReservation();
      navigate('/success', { state: { bookingData: data.data, eventName: event.name } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm booking.');
      if (err.response?.status === 400 || err.response?.status === 404) {
        // Reservation likely expired
        clearReservation();
        setSelectedSeats([]);
        await fetchEventData();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleExpire = () => {
    clearReservation();
    setSelectedSeats([]);
    setError('Reservation expired. Please select seats again.');
    fetchEventData();
  };

  if (loading) return <Loader />;
  if (!event) return <div className="container">Event not found</div>;

  return (
    <div className="event-details-page container">
      <div className="event-info-panel">
        <h2>{event.name}</h2>
        <p>{event.venue} | {new Date(event.dateTime).toLocaleString()}</p>
      </div>

      <ErrorMessage message={error} />

      {reservation && (
        <div className="reservation-active-banner">
          <CountdownTimer expiresAt={reservation.expiresAt} onExpire={handleExpire} />
        </div>
      )}

      <div className="booking-layout">
        <div className="seat-selection-area">
          <SeatGrid 
            seats={seats} 
            selectedSeats={reservation ? reservation.seatNumbers : selectedSeats} 
            onToggleSeat={handleToggleSeat} 
          />
        </div>

        <div className="booking-sidebar">
          <div className="summary-card">
            <h3>Booking Summary</h3>
            
            <div className="selected-seats-list">
              <span className="label">Selected Seats ({reservation ? reservation.seatNumbers.length : selectedSeats.length}):</span>
              <div className="seat-badges">
                {(reservation ? reservation.seatNumbers : selectedSeats).map(seat => (
                  <span key={seat} className="seat-badge">{seat}</span>
                ))}
                {(reservation ? reservation.seatNumbers : selectedSeats).length === 0 && (
                  <span className="text-muted">None selected</span>
                )}
              </div>
            </div>

            <div className="booking-actions">
              {!reservation ? (
                <button 
                  className="btn-primary full-width"
                  disabled={selectedSeats.length === 0 || actionLoading}
                  onClick={handleReserve}
                >
                  {actionLoading ? 'Reserving...' : 'Reserve Seats'}
                </button>
              ) : (
                <button 
                  className="btn-success full-width"
                  disabled={actionLoading}
                  onClick={handleConfirmBooking}
                >
                  {actionLoading ? 'Confirming...' : 'Confirm Booking'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
