# Library Management System

A full-stack web application for managing a library, borrowing books, and booking study spaces.

## 🚀 Live Deployment
- **Frontend (Vercel):**https://library-frontend-mu-five.vercel.app/
- **Backend API (Vercel):**https://library-api-beta.vercel.app/books

## ✨ Features
- **Authentication:** Secure JWT-based login and registration.
- **Role-Based Access Control (RBAC):** Distinct permissions for standard Users and Admins.
- **Book Catalog:** Browse, search, and view detailed book information.
- **Reading List:** Logged-in users can curate a personal list of books.
- **Borrow Requests:** Users can request books; Admins can approve or reject requests.
- **Space Booking:** Users can reserve study spaces; Admins can manage confirmations.

## 🛠️ Tech Stack
- **Frontend:** React, Vite, React Router, Axios, CSS3 (Glassmorphism design).
- **Backend:** NestJS, TypeScript, Prisma ORM.
- **Database:** PostgreSQL (hosted on Neon).
- **Deployment:** Vercel (Frontend & Backend).

## 📸 Screenshots
### Home Page
![Home Page](screenshots/homepage1.png)
### Admin Dashboard
![Admin Dashboard](screenshots/admin image.png)

## 💻 Local Setup Instructions

### 1. Backend (API)
```bash
cd api
npm install

# Create a .env file in the api folder with your PostgreSQL URL:
# DATABASE_URL="postgresql://user:password@host/dbname"
# JWT_SECRET="your-secret-key"

npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run start:dev