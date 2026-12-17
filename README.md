# ShopSphere | Full-Stack E-Commerce Platform

A full-stack e-commerce web application built as a BCA project using the MERN stack. ShopSphere provides a complete shopping experience with product discovery, user authentication, wishlist management, cart and checkout, online payments, order tracking, and an admin dashboard.

## Features

### Customer Features

- User registration and login using JWT authentication.
- Browse a catalogue of approximately 1,200 demo products across 10 categories.
- Search products and filter by category.
- Product sorting and pagination.
- Add and remove products from the cart.
- Wishlist management with persistence across login sessions.
- Checkout with customer and delivery details.
- Cash on Delivery (COD) and Razorpay online payment options.
- View personal order history and order details.

### Admin Features

- Admin authentication and protected routes.
- View and manage customer orders.
- Update order statuses.
- Add new products.
- Edit existing product information.
- Delete products.
- View product prices, stock quantities and active status.

### Recommendation System

- Rules-based product recommendations.
- Uses product categories, popularity and interaction data.
- Provides personalized product suggestions through a recommendation API.

**Note:** The recommendation system is rules-based and does not currently use a trained machine-learning model.

## Project Screenshots

### 1. Login Page

![Login Page](screenshots/01-login.png)

### 2. Product Store

![Product Store](screenshots/02-product-store.png)

### 3. Product Catalogue

![Product Catalogue](screenshots/03-product-catalogue.png)

### 4. Shopping Cart

![Shopping Cart](screenshots/04-cart.png)

### 5. Checkout Page

![Checkout Page](screenshots/05-checkout.png)

### 6. My Orders

![My Orders](screenshots/06-orders.png)

### 7. Admin Dashboard

![Admin Dashboard](screenshots/07-admin.png)

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT |
| Payments | Razorpay |
| API | REST API |
| Development Tools | VS Code, Git, GitHub |

## Project Structure

```text
ShopSphere/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── auth.jsx
│   │   ├── checkout.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env.example
│   ├── package.json
│   └── index.html
│
├── .gitignore
├── package-lock.json
└── README.md
```

## Requirements

- Node.js 20 or a compatible version.
- npm.
- MongoDB Atlas account or local MongoDB instance.
- Razorpay test account for online payment testing.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Mayankydv1111/shopsphere.git
cd shopsphere
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example`:

```bash
cp .env.example .env
```

Configure the required environment variables in `backend/.env`.

Example:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

Use the actual variable names defined in your backend configuration.

Start the backend:

```bash
npm run dev
```

Backend API:

```text
http://localhost:5001
```

Health check:

```text
http://localhost:5001/api/health
```

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Configure the frontend API URL and other required public environment variables using the names defined in the frontend source code.

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### 4. Seed Demo Products

The backend includes a seed script for generating approximately 1,200 demonstration products across 10 categories.

From the backend directory:

```bash
npm run seed
```

Product images use placeholder image URLs. These demo records are not actual retailer listings.

## Payment Integration

ShopSphere integrates Razorpay for online payment processing.

The payment workflow includes:

1. Creating an internal order.
2. Creating a Razorpay payment order through the backend.
3. Opening Razorpay Checkout on the frontend.
4. Verifying payment signatures on the backend.
5. Updating payment status in MongoDB.
6. Processing Razorpay webhook events.

Cash on Delivery is also supported.

Use Razorpay test credentials during development. Never expose the Razorpay secret key in frontend code or commit credentials to GitHub.

## Security

- JWT-based authentication.
- Protected customer and admin routes.
- Admin-only product and order management endpoints.
- Environment variables for sensitive configuration.
- Password hashing.
- Backend payment signature verification.
- Request rate limiting and security headers.

## Future Improvements

- Deploy frontend and backend to production hosting.
- Add automated unit and integration tests.
- Improve recommendation algorithms.
- Add product reviews and ratings.
- Implement shipping and delivery tracking.
- Add refund and return workflows.
- Introduce cloud-based product image storage.
- Improve monitoring, logging and performance.

## Author

### Mayank Yadav

GitHub: [Mayankydv1111](https://github.com/Mayankydv1111)

## Disclaimer

ShopSphere is an educational full-stack e-commerce project developed for academic and portfolio purposes. Demo product information and placeholder images are used for demonstration. Production deployment requires additional security, payment, compliance and operational testing.
