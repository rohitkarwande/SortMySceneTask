import React from 'react';
import Seat from './Seat';


const SeatGrid = ({ seats, selectedSeats, onToggleSeat }) => {
  // Group seats by row (e.g., A1, A2 -> Row A)
  const rows = {};
  seats.forEach(seat => {
    const row = seat.seatNumber.charAt(0);
    if (!rows[row]) rows[row] = [];
    rows[row].push(seat);
  });

  return (
    <div className="seat-grid-container">
      <div className="screen-indicator">Screen</div>
      <div className="seat-grid">
        {Object.keys(rows).sort().map(row => (
          <div key={row} className="seat-row">
            <span className="row-label">{row}</span>
            <div className="seats">
              {rows[row].map(seat => (
                <Seat
                  key={seat._id}
                  seat={seat}
                  isSelected={selectedSeats.includes(seat.seatNumber)}
                  onToggle={onToggleSeat}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="seat-legend">
        <div className="legend-item">
          <div className="seat seat-available legend-box"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="seat seat-selected legend-box"></div>
          <span>Selected</span>
        </div>
        <div className="legend-item">
          <div className="seat seat-reserved legend-box"></div>
          <span>Reserved</span>
        </div>
        <div className="legend-item">
          <div className="seat seat-booked legend-box"></div>
          <span>Booked</span>
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
