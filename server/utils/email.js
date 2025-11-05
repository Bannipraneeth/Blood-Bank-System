const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (to, subject, html, text) => {
  try {
    const info = await transporter.sendMail({
      from: `"Blood Bank System" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''),
      html,
    });
    console.log('Email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    return false;
  }
};

const sendVerificationEmail = async (email, token, name) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d32f2f;">Welcome to Blood Bank System</h2>
      <p>Hello ${name},</p>
      <p>Thank you for registering with us. Please verify your email address by clicking the link below:</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${verificationUrl}" style="background-color: #d32f2f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
      </p>
      <p>Or copy and paste this link into your browser:</p>
      <p style="color: #666; font-size: 12px;">${verificationUrl}</p>
      <p>This link will expire in 24 hours.</p>
      <p>If you didn't create an account, please ignore this email.</p>
    </div>
  `;
  return await sendEmail(email, 'Verify Your Email - Blood Bank System', html);
};

const sendPasswordResetEmail = async (email, token, name) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d32f2f;">Password Reset Request</h2>
      <p>Hello ${name},</p>
      <p>You requested to reset your password. Click the link below to set a new password:</p>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #d32f2f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
      </p>
      <p>Or copy and paste this link into your browser:</p>
      <p style="color: #666; font-size: 12px;">${resetUrl}</p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
  `;
  return await sendEmail(email, 'Reset Your Password - Blood Bank System', html);
};

const sendBloodRequestNotification = async (email, donorName, requestDetails) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d32f2f;">New Blood Request in Your Area</h2>
      <p>Hello ${donorName},</p>
      <p>A new blood request has been posted that matches your profile:</p>
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Blood Group Required:</strong> ${requestDetails.bloodGroup}</p>
        <p><strong>Units Needed:</strong> ${requestDetails.units}</p>
        <p><strong>Hospital:</strong> ${requestDetails.hospital}</p>
        <p><strong>Location:</strong> ${requestDetails.location}</p>
        <p><strong>Urgency:</strong> ${requestDetails.urgency}</p>
      </div>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #d32f2f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">View Request</a>
      </p>
      <p>Thank you for being a donor!</p>
    </div>
  `;
  return await sendEmail(email, 'New Blood Request - Your Help is Needed', html);
};

const sendMatchNotification = async (email, recipientName, requestDetails) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #28a745;">Donor Found for Your Request</h2>
      <p>Hello ${recipientName},</p>
      <p>Great news! A donor has accepted your blood request.</p>
      <div style="background-color: #e8f5e9; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Blood Group:</strong> ${requestDetails.bloodGroup}</p>
        <p><strong>Units:</strong> ${requestDetails.units}</p>
      </div>
      <p style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL}/dashboard/chat" style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Open Chat</a>
      </p>
      <p>You can now coordinate with the donor through our secure chat system.</p>
    </div>
  `;
  return await sendEmail(email, 'Donor Found - Blood Bank System', html);
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendBloodRequestNotification,
  sendMatchNotification,
};

