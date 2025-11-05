# Blood Bank Management System - Setup Guide

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation Steps

### 1. Install Dependencies

```bash
npm run install-all
```

This will install dependencies for:
- Root package
- Server (backend)
- Client (frontend)

### 2. Database Setup (MongoDB)

1. Ensure MongoDB is running locally (default port 27017) or provision a cloud instance.

2. Copy the environment file:
```bash
cp server/.env.example server/.env
```

3. Update `server/.env` with your MongoDB connection URI:
```
MONGO_URI=mongodb://127.0.0.1:27017/bloodbank
```

4. No migrations are required with Mongoose; collections are created automatically.

### 3. Email Configuration

Update `server/.env` with your email service credentials:
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@bloodbank.com
```

**Note:** For Gmail, you'll need to:
1. Enable 2-factor authentication
2. Generate an App Password (not your regular password)
3. Use the App Password in `EMAIL_PASS`

### 4. JWT Secret

Generate a secure JWT secret and update `server/.env`:
```
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

You can generate one using:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Frontend Configuration

Copy the client environment file (optional):
```bash
cp client/.env.example client/.env
```

Update if your API URL is different:
```
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode

Run both server and client concurrently:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend on `http://localhost:5173`

### Production Build

1. Build the frontend:
```bash
npm run build
```

2. Start the server:
```bash
npm start
```

## Project Structure

```
BloodBankSystem/
├── server/              # Backend API
│   ├── config/         # Database configuration
│   ├── controllers/    # Route controllers (if added)
│   ├── middleware/     # Custom middleware (auth, etc.)
│   ├── routes/         # API routes
│   ├── utils/          # Utility functions
│   └── scripts/        # Database migration scripts
├── client/             # Frontend React app
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Page components
│   │   ├── services/   # API service functions
│   │   └── context/    # React context providers
└── README.md
```

## Testing the Application

1. **Register a new user:**
   - Go to `/register`
   - Fill in all required fields
   - Check your email for verification link

2. **Login:**
   - Go to `/login`
   - Use your registered email/mobile and password

3. **Create a blood request:**
   - Login and go to `/request-blood`
   - Fill in the request form
   - Submit

4. **Search for donors:**
   - Go to `/find-donor`
   - Select blood group and location
   - View anonymous results

5. **Manage donor profile:**
   - Go to `/donor-profile`
   - Update eligibility information
   - Add donation records

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `server/.env`
- Ensure database exists

### Email Not Sending
- Verify email credentials
- Check firewall/network settings
- For Gmail, ensure App Password is used (not regular password)

### Port Already in Use
- Change `PORT` in `server/.env`
- Change port in `client/vite.config.js`

### CORS Issues
- Ensure `FRONTEND_URL` in `server/.env` matches your frontend URL
- Check CORS configuration in `server/index.js`

## Security Notes

1. **Never commit `.env` files** - They contain sensitive information
2. **Use strong JWT secrets** in production
3. **Enable HTTPS** in production
4. **Use environment-specific configurations**
5. **Regular database backups** are recommended

## Next Steps

- Set up SSL/TLS certificates for HTTPS
- Configure production database
- Set up automated backups
- Configure monitoring and logging
- Review and update security settings

## Support

For issues or questions, refer to the PRD document or check the codebase documentation.

