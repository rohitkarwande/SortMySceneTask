# Event Ticket Booking System


## Features
- **User Authentication:** JWT-based login and registration.
- **Event Catalog:** Browse upcoming events and view their details.
- **Interactive Seat Map:** Select available seats visually. Green (Available), Yellow (Reserved), Red (Booked).
- **Concurrent Booking Prevention:** Uses MongoDB Transactions to lock seats atomically and avoid race conditions.
- **Reservation Expiry:** Reservations automatically expire after 10 minutes using MongoDB TTL indexes, releasing the seats back to available.

## Tech Stack
- **Frontend:** React.js (Vite), React Router, Axios, CSS Modules/Custom CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose

## Architecture Decisions & Double Booking Prevention
To prevent double bookings (race conditions where two users attempt to book the same seat simultaneously), the backend utilizes **MongoDB Transactions**. 

When a user initiates a reservation:
1. A transaction session starts.
2. The system queries for the selected seats *and* ensures their status is exactly `'available'`.
3. If the count of available seats returned matches the requested count, it atomically updates them to `'reserved'`.
4. If the counts do not match (meaning another user just reserved/booked one), the transaction is aborted, and an error is returned.
5. A reservation document is created.

**Reservation Expiry Strategy:**
The `Reservation` collection has a TTL (Time-To-Live) index on the `expiresAt` field. When a reservation document is automatically deleted by MongoDB after 10 minutes, the seats must be reverted. Since TTL deletions do not trigger Mongoose middleware easily, a robust system typically implements a background worker (like a cron job) or a change stream to revert the seats. 

## MongoDB Setup (Important!)
Transactions **require** a MongoDB Replica Set. The easiest way to get one is to use **MongoDB Atlas** (which is free):
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create an account.
2. Build a new free "Shared" cluster.
3. Under "Database Access", create a new database user and password.
4. Under "Network Access", add your IP address (or `0.0.0.0/0` to allow all).
5. Click "Connect" on your cluster, choose "Connect your application", and copy the connection string.
6. Replace `<password>` in the string with your database user's password.

## Environment Variables
Create a `.env` file in the `backend` directory:
```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
```

## How to Run Backend
1. `cd backend`
2. `npm install`
3. Ensure your `.env` file is set up.
4. Run the seed script to populate data: `node seed.js`
5. Start the server: `npm start` (or `node server.js`)

## How to Run Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`
4. Open the displayed local URL in your browser.

