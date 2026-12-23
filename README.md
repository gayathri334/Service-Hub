<<<<<<< HEAD
# Service Hub 🛠️
> **“Every Essential Service, All in One Place.”**

Service Hub is a full-stack, responsive, production-ready web application connecting customers with background-verified service professionals across **Home Maintenance**, **Healthcare**, and **Other Essentials**.

---

## 🌟 Key Highlights & Architectural Features

### 1. Dynamic Database-Driven Categories
- Categories and subcategories are managed dynamically via database models (`Category`, `Subcategory`), not hardcoded.
- Admin can dynamically create, edit, reorder, or toggle active status of any category or subcategory with Lucide icons.
- **Home Maintenance**: Electricians, Plumbers, Carpenters, Painters, AC & Appliance Repair, Cleaning Professionals.
- **Healthcare**: Doctors and Specialists, Dentists, Clinics and Hospitals, Diagnostic Labs, Ambulance Emergency (108).
- **Other Essentials**: Mechanics, Tutors and Teachers, Legal Professionals, Pest Control, Movers & Packers, Beauty & Personal Care.

### 2. Multi-Role RBAC (Role-Based Access Control)
- **Customer**:
  - Email/Password, Phone OTP (demo `123456`), and Google sign-in.
  - Discover professionals via keyword, category, PIN code, or browser GPS location.
  - Filter by minimum rating, distance, price range, "Available Today", and "Verified Pros Only".
  - Book scheduled time slots, request custom price quotes, and direct messaging via in-app chat.
  - Payment checkout with fee breakdown (Base Price + ₹49 Convenience Fee).
  - Booking tracking (`PENDING` ➔ `ACCEPTED` ➔ `IN_PROGRESS` ➔ `COMPLETED` / `CANCELLED`).
  - Strict review gate: Reviews are permitted **only after a completed booking**.
- **Service Provider**:
  - Onboarding and profile creation with document upload (ID proof & trade licence).
  - Manage services, custom pricing, duration, and working hours.
  - Accept or decline incoming bookings, progress jobs, and reply to reviews.
  - Toggle live availability ("Available Today").
  - Upgrade subscription tier (`PRO`, `PREMIUM`) and purchase featured placement.
- **Admin**:
  - Live revenue analytics: Gross Booking Volume (GMV), Platform Commissions (10%), Convenience Fees.
  - Document verification review queue: Inspect provider credentials, click **Approve** (grants verified badge), **Request More Docs**, or **Reject**.
  - Dynamic taxonomy manager (add categories and subcategories).
  - Review moderation and abuse filtering.
  - User and provider suspension controls.

### 3. Direct Contact & Real-Time In-App Chat
- Seamless customer-provider chat modal with conversation persistence in the database.
- Quick action triggers for direct phone calls and WhatsApp messaging with prefilled context.

### 4. Bilingual Localization
- Quick-toggle in the top navbar supporting **English** and **Tamil (தமிழ்)**.

---

## 💻 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons, React Router v6, Axios |
| **Backend** | Node.js, Express.js REST API, JSON Web Tokens (JWT), Bcrypt.js, Multer |
| **Database & ORM** | Prisma ORM with SQLite (Local Zero-Config) / PostgreSQL (Production ready) |
| **Payments** | Razorpay & Stripe Integration (with sandbox simulator & live key hooks) |
| **Localization** | Context-driven i18n supporting English & Tamil |

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- Node.js (v18+ recommended, tested on Node v22)
- npm (v9+)

### Installation

1. **Clone the repository and enter the directory**:
   ```bash
   cd "Service Hub"
   ```

2. **Setup Server**:
   ```bash
   cd server
   npm install
   npx prisma db push
   npm run prisma:seed
   ```
   *(This initializes the database with sample dynamic categories, providers, reviews, and test users).*

3. **Setup Client**:
   ```bash
   cd ../client
   npm install
   ```

4. **Run both concurrently**:
   From the project root:
   ```bash
   # In terminal 1 (Server):
   cd server
   node src/index.js

   # In terminal 2 (Client):
   cd client
   npx vite --port 5180 --host
   ```

5. Open your browser and navigate to:
   👉 **http://localhost:5180**

---

## 🔑 Pre-Seeded Test Credentials

For fast review, the login page (`/login`) includes **1-Click Instant Demo Login Buttons**:

| Role | Email | Password | Features Accessible |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@servicehub.com` | `admin123` | Full admin analytics, provider verification, category taxonomy, moderation |
| **Customer** | `customer@servicehub.com` | `password123` | Booking history, post-service verified review, in-app chat, saved favorites |
| **Verified Provider** | `karthik.electric@servicehub.com` | `password123` | Accept/progress bookings, manage electrical services, reply to reviews |
| **Pending Provider** | `ramesh.wood@servicehub.com` | `password123` | Profile under verification; test Admin approval workflow |

---

## 📡 REST API Endpoints Overview

### Authentication (`/api/auth`)
- `POST /register`: Register customer or provider
- `POST /login`: Email & password login
- `POST /otp/request`: Request 6-digit OTP (demo: `123456`)
- `POST /otp/verify`: Verify OTP and establish session
- `POST /google`: Google OAuth simulation
- `GET /me`: Get authenticated user session

### Dynamic Categories (`/api/categories`)
- `GET /`: Get all active categories with subcategories
- `GET /admin`: Admin taxonomy view
- `POST /`: Admin create new category
- `POST /subcategory`: Admin create subcategory under a category

### Providers & Search (`/api/providers`)
- `GET /search`: Search with filters (keyword, category, subcategory, location, lat/lng distance, minRating, price, verifiedOnly, availableOnly, sortBy)
- `GET /:id`: Provider profile with services, gallery, and verified reviews
- `PUT /profile`: Provider updates business details & working hours
- `POST /documents`: Upload verification documents (ID proof & trade licence)
- `POST /services`: Add a service item
- `DELETE /services/:id`: Delete a service item
- `POST /subscription`: Upgrade subscription tier (Free, Pro, Premium)
- `POST /favorite`: Toggle customer saved provider

### Bookings & Quotes (`/api/bookings`)
- `POST /`: Create scheduled booking
- `GET /customer`: List customer bookings
- `GET /provider`: List provider received bookings
- `PATCH /:id/status`: Update booking lifecycle (`ACCEPTED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`)
- `POST /quotation`: Request custom quotation
- `PATCH /quotation/:id/respond`: Provider quotation offer

### Payments (`/api/payments`)
- `POST /checkout-session`: Calculate fee breakdown (base price + ₹49 convenience fee)
- `POST /verify`: Verify and record transaction (Razorpay, Stripe, Cash on Delivery)

### Reviews (`/api/reviews`)
- `POST /`: Submit review (**enforces completed booking verification check**)
- `POST /:id/reply`: Provider replies to customer review

### Direct Chat (`/api/chat`)
- `GET /conversation/:partnerId`: Retrieve message history
- `POST /send`: Dispatch new message

### Admin Operations (`/api/admin`)
- `GET /analytics`: GMV volume, platform revenue, commissions, and counts
- `GET /providers`: List providers for verification
- `PATCH /providers/:id/verify`: Approve, reject, or request additional docs
- `GET /users`: List users
- `PATCH /users/:id/suspend`: Toggle user/provider suspension
- `GET /reviews`: List reviews
- `PATCH /reviews/:id/moderate`: Flag or hide review

---

## ☁️ Deployment Guide (AWS)

1. **Database Migration to PostgreSQL**:
   In `server/prisma/schema.prisma`, update the datasource:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
   Set `DATABASE_URL="postgresql://user:password@aws-rds-host:5432/servicehub"` in AWS Parameter Store or `.env`.

2. **Backend**:
   - Deploy `server/` to AWS Elastic Beanstalk or AWS ECS / App Runner.
   - Attach an S3 bucket with AWS IAM credentials for cloud document storage.

3. **Frontend**:
   - Run `npm run build` in `client/` to generate production assets in `client/dist`.
   - Deploy `dist/` to AWS S3 + CloudFront CDN.

---

## 💡 Assumptions & Future Enhancements
- **Push Notifications**: Current notification architecture triggers in-app alerts and notifications table entries; future iterations can connect Firebase Cloud Messaging (FCM) or AWS SNS for SMS.
- **Live Video Consultations**: For Healthcare providers, WebRTC peer-to-peer video calls can be enabled directly inside the app.
- **Provider Multi-Staff Scheduling**: Assign specific field technicians to individual booking jobs.
=======
# Service-Hub
>>>>>>> 83f86776c1fc89dd1ccb9740b6c8cd6c6e9a2056
