# ShopSphere — AI-Powered E-Commerce Starter

A from-scratch MERN starter for a BCA project. Includes:
- React + Vite storefront
- Express + MongoDB API
- JWT registration/login
- 1,200 seeded demo products across 10 categories
- Product search, category filtering and pagination
- Basic interaction tracking and personalized recommendation endpoint
- Cart UI (client-side starter)
- Razorpay order creation and signature verification endpoints (test credentials required)

## Requirements
- Node.js 20+
- MongoDB Atlas or local MongoDB
- Razorpay test account (optional until payments are configured)

## 1. Backend setup
```bash
cd backend
cp .env.example .env
# Set MONGO_URI and JWT_SECRET in .env
npm install
npm run seed
npm run dev
```
API runs at http://localhost:5000.

## 2. Frontend setup
In a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open http://localhost:5173.

## Demo product catalogue
`npm run seed` inserts 1,200 generated demo records. Product images use Picsum placeholder URLs. Replace these with licensed/product-specific images before public launch. Generated product names are demonstration data, not actual retailer listings.

## Payments
Razorpay integration is a starter flow. Add test keys to `backend/.env` and `frontend/.env`. Do not use live keys until your business/payment account is approved and you have tested the complete flow. Never expose `RAZORPAY_KEY_SECRET` in frontend code. Payment verification must remain on the backend.

## Production checklist
Before public launch:
- Add admin role provisioning and admin-only product/order routes.
- Move cart to server-side persistence.
- Add inventory reservation, shipping, refunds, returns and webhook handling.
- Add robust validation, rate limits, audit logging and automated tests.
- Use Cloudinary or another image host for real product images.
- Configure HTTPS, CORS allowed origins, secrets and backups.
- Review Razorpay's current integration and compliance requirements.

This is a runnable educational starter, not a finished Amazon/Flipkart-scale production system.
