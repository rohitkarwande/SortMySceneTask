import React, { createContext, useState, useContext, useEffect } from 'react';

const ReservationContext = createContext();

export const useReservation = () => useContext(ReservationContext);

export const ReservationProvider = ({ children }) => {
  const [reservation, setReservation] = useState(null);

  // Load from session storage to persist across reloads within the 10 min window
  useEffect(() => {
    const stored = sessionStorage.getItem('currentReservation');
    if (stored) {
      setReservation(JSON.parse(stored));
    }
  }, []);

  const initiateReservation = (data) => {
    setReservation(data);
    sessionStorage.setItem('currentReservation', JSON.stringify(data));
  };

  const clearReservation = () => {
    setReservation(null);
    sessionStorage.removeItem('currentReservation');
  };

  return (
    <ReservationContext.Provider value={{ reservation, initiateReservation, clearReservation }}>
      {children}
    </ReservationContext.Provider>
  );
};
