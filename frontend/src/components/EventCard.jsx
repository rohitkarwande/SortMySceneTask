import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Users } from 'lucide-react';


const EventCard = ({ event }) => {
  const date = new Date(event.dateTime).toLocaleDateString('en-US', {
    weekday: 'short', month: 'long', day: 'numeric', year: 'numeric'
  });
  const time = new Date(event.dateTime).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="event-card">
      <div className="event-card-header">
        <h3>{event.name}</h3>
      </div>
      <div className="event-card-body">
        <div className="event-detail">
          <Calendar size={16} />
          <span>{date} at {time}</span>
        </div>
        <div className="event-detail">
          <MapPin size={16} />
          <span>{event.venue}</span>
        </div>
        <div className="event-detail">
          <Users size={16} />
          <span>{event.availableSeats !== undefined ? event.availableSeats : event.totalSeats} Available Seats</span>
        </div>
      </div>
      <div className="event-card-footer">
        <Link to={`/events/${event._id}`} className="btn-primary full-width">
          View Seats
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
