# Rule-Based Discount Eligibility Management System (FSD-49)

## Project Overview
Full-stack application enforcing strict, database-backed rule evaluation for discount eligibility and application across `CUSTOMER` and `ADMIN` roles.

## Tech Stack Used
- Backend: Node.js, Express, Mongoose, JWT, bcryptjs, dotenv, cors
- Database: MongoDB
- Frontend: React, Vite

## User Roles and Permissions
- **CUSTOMER:** Register/login, view active discounts, check eligibility, apply eligible discounts, view usage history.
- **ADMIN:** Register/login, create discount rules, view rules and discount usage reports.

## API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/discounts`, `POST /api/discounts/check`, `POST /api/discounts/apply`, `GET /api/discounts/history`
- `POST /api/admin/rules`, `GET /api/admin/rules`, `GET /api/admin/report`

## Database Collections
- `users`, `discountrules`, `eligibilitylogs`, `discountusages`

## Steps to Run Locally
1. Backend: `cd backend && npm install && cp .env.example .env` (set `MONGO_URI` and `JWT_SECRET`), then `npm run dev`.
2. Frontend: `cd frontend && npm install && cp .env.example .env` (set `VITE_API_BASE_URL=http://localhost:5000/api`), then `npm run dev`.

## Live Deployment Links
- Frontend: `<ADD_LIVE_FRONTEND_URL>`
- Backend: `<ADD_LIVE_BACKEND_URL>`
# Rule-Based-Discount-Eligibility-Management-System
# fsd-49-discount-system
# fsd-49-discount-system
