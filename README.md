# Blood Bank Management System

A comprehensive web-based platform connecting blood donors with recipients, facilitating timely access to blood donations through an anonymous matching system.

## Features

- **User Registration & Authentication**: Secure registration with email verification and password recovery
- **Blood Request System**: Post and manage blood requirement requests
- **Donor Search**: Anonymous search for available donors by blood group and location
- **Smart Matching**: Automatic matching between donors and recipients
- **Anonymous Chat**: Secure in-platform communication between donors and recipients
- **Donor Profile Management**: Track donation history and eligibility status
- **Notifications**: Email and in-app notifications for urgent requests

## Tech Stack

### Backend
- Node.js + Express.js
- PostgreSQL (database)
- JWT (authentication)
- Socket.io (real-time chat)
- Nodemailer (email notifications)
- bcrypt (password hashing)

### Frontend
- React + Vite
- Tailwind CSS
- React Router
- Axios
- Socket.io-client

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env`
   - Fill in your database credentials, JWT secret, and email configuration

3. **Set up database:**
   ```bash
   cd server
   npm run db:migrate
   ```

4. **Start development servers:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - Frontend on `http://localhost:5173`

## Project Structure

```
BloodBankSystem/
├── server/          # Backend API
│   ├── config/     # Configuration files
│   ├── controllers/ # Route controllers
│   ├── models/     # Database models
│   ├── routes/     # API routes
│   ├── middleware/ # Custom middleware
│   ├── utils/      # Utility functions
│   └── migrations/ # Database migrations
├── client/          # Frontend React app
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/     # Page components
│   │   ├── services/  # API services
│   │   ├── context/   # React context
│   │   └── utils/     # Utility functions
└── README.md
```

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- HTTPS support
- Data encryption at rest
- Role-based access control
- Anonymous donor information

## License

MIT

