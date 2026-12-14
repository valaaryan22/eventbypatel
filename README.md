# Event's By Patel - Event Management System

A unified full-stack event management web application built with **Next.js (App Router)** and **MongoDB**.

## Prerequisites

- Node.js 20+
- MongoDB Atlas / MongoDB connection string

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env.local` (see `.env.example`):
   - `MONGODB_URI`
   - `MONGODB_DB`
   - `SECRET_KEY`
   - `EMAIL_USER`, `EMAIL_PASSWORD`
   - `GOOGLE_CLIENT_ID`

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Features

- **Home Page**: Hero showcase, Featured Services, Event Highlights carousel with lightbox, Expertise links, and Contact form.
- **Services & Booking**: Browse services, book events with package selection and WhatsApp redirect, stored in MongoDB.
- **Gallery**: Filterable portfolio with category filters, guest/authenticated photo likes, and fullscreen lightbox.
- **Authentication**: Register, Login with math security check, Google Sign-In, Forgot/Reset Password, Change Password.
- **User Dashboard**: View and cancel bookings, manage liked images, update profile/notification settings, and delete account.
- **Admin Panel**: Overview statistics, manage services, upload/edit/delete gallery images, update booking statuses, and manage users.
