import React from 'react';


const Seat = ({ seat, isSelected, onToggle }) => {
  const getSeatClass = () => {
    if (seat.status === 'booked') return 'seat-booked';
    if (seat.status === 'reserved') return 'seat-reserved';
    if (isSelected) return 'seat-selected';
    return 'seat-available';
  };

  const isDisabled = seat.status === 'booked' || seat.status === 'reserved';

  return (
    <button
      className={`seat ${getSeatClass()}`}
      disabled={isDisabled}
      onClick={() => onToggle(seat.seatNumber)}
      title={`${seat.seatNumber} - ${seat.status}`}
    >
      {seat.seatNumber}
    </button>
  );
};

export default Seat;
