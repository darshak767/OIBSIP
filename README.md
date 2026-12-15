# PizzaHub — Full-Stack Pizza Delivery Application (MERN)

**Oasis Infobyte — Web Development & Designing Internship (Level 3)**  
A full-stack MERN pizza delivery web application featuring a complete **Customer Storefront** and **Administrator Panel** connected to MongoDB Atlas.

> **Note on Payments:** Online payment gateways (Razorpay, Stripe, PayPal) are intentionally excluded in this phase. Orders are created and persisted with `paymentStatus: "pending"`.

---

## Features

### Customer Application
- **Home Page:** PizzaHub landing page with live featured pizzas, "Browse Menu" & "Build Your Own Pizza" CTAs, and responsive navigation.
- **Authentication:** Customer registration, email verification via Nodemailer, JWT login, `bcryptjs` password hashing, and protected routes.
- **Pizza Menu:** Live menu from MongoDB with search, Veg / Non-Veg filtering, availability status, and cart actions.
- **Custom Pizza Builder:** Dynamic pizza builder (1 base, 1 sauce, 1 cheese, multiple vegetables) with real-time price calculation.
- **Shopping Cart & Checkout:** `localStorage` cart persistence, quantity controls, server-side price & ingredient validation on checkout, and automatic cart clearing after order creation.
- **Customer Dashboard & Order Tracking:** Account summary, order history, itemized order details, and live 4-step order tracking (`placed` → `preparing` → `out_for_delivery` → `delivered`, plus `cancelled`).

### Admin Panel (`/admin`)
- **Admin Authentication:** Role-based access control (`role: "admin"`), dedicated `/admin/login`, and `seedAdmin.js` CLI provisioning (no public admin registration).
- **Dashboard:** Live MongoDB statistics (total orders, created order value vs. paid revenue, customers, pizzas, order status breakdown, low-stock alerts, and recent orders).
- **Pizza Management:** Add, edit, delete pizzas, and toggle menu availability.
- **Inventory Management:** Manage custom pizza ingredients, prices, stock quantities, and low-stock thresholds; prevents deleting ingredients referenced by existing orders.
- **Order Management:** Search and filter orders, view full order & custom pizza details, and update order status with validated transitions.
- **Customer Management:** Search customers, view account verification status, order counts, and customer order history (sensitive credentials are never exposed).

---

## Tech Stack
- **Frontend:** React 19, Vite, React Router DOM, Context API, Fetch API, CSS3
- **Backend:** Node.js, Express 5, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `nodemailer`
- **Database:** MongoDB Atlas

---

## Local Setup

### 1. Backend Setup
```bash
cd backend
npm install
```
Copy `backend/.env.example` to `backend/.env` and fill in your credentials (`MONGO_URI`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `CLIENT_URL`).

Seed sample pizzas, ingredients, and the first admin account:
```bash
node seedPizzas.js
node seedIngredients.js

# Provision local developer admin account (or set ADMIN_EMAIL / ADMIN_PASSWORD in backend/.env)
node seedAdmin.js
```

### Developer Admin Login (Local Development)
After running `node seedAdmin.js` with the recommended local dev credentials below (in PowerShell):
```powershell
$env:ADMIN_NAME="PizzaHub Admin"
$env:ADMIN_EMAIL="admin@pizzahub.com"
$env:ADMIN_PASSWORD="Admin@1234"
node seedAdmin.js
```
- **Admin Portal URL:** `http://localhost:5173/admin/login`
- **Dev Admin Email:** `admin@pizzahub.com`
- **Dev Admin Password:** `Admin@1234`

> Change these credentials before deploying to production.

Start the backend server:
```bash
node server.js
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```
Copy `frontend/.env.example` to `frontend/.env` (defaults to `http://localhost:5000/api`).

Start the development server:
```bash
npm run dev
```

---

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register customer & send verification email
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/auth/verify-email/:token` — Verify email address
- `GET /api/auth/me` — Get authenticated user profile *(Protected)*

### Pizzas & Ingredients
- `GET /api/pizzas` — List available pizzas (`?search=&category=`)
- `GET /api/pizzas/:id` — Get single available pizza
- `GET /api/ingredients` — List in-stock ingredients grouped by category

### Orders (`/api/orders`) *(Protected)*
- `POST /api/orders` — Create order with server-calculated prices
- `GET /api/orders/my-orders` — Get logged-in customer's orders
- `GET /api/orders/:id` — Get single order owned by customer

### Admin (`/api/admin`) *(Protected + Admin Role Required)*
- `GET /api/admin/dashboard` — Store statistics, low-stock alerts, recent orders
- `GET /api/admin/pizzas` — List all pizzas
- `POST /api/admin/pizzas` — Create pizza
- `PUT /api/admin/pizzas/:id` — Update pizza / availability
- `DELETE /api/admin/pizzas/:id` — Delete pizza
- `GET /api/admin/ingredients` — List all ingredients
- `POST /api/admin/ingredients` — Create ingredient
- `PUT /api/admin/ingredients/:id` — Update ingredient stock/price/threshold
- `DELETE /api/admin/ingredients/:id` — Delete unreferenced ingredient
- `GET /api/admin/orders` — List/search/filter all orders
- `GET /api/admin/orders/:id` — Get order details
- `PUT /api/admin/orders/:id/status` — Update order status (validated transitions)
- `GET /api/admin/customers` — List/search customers with order counts
- `GET /api/admin/customers/:id` — View customer profile & order history

---

## Deployment Preparation
1. **Backend (Render / Railway / Fly.io):**
   - Root directory: `backend`
   - Start command: `node server.js`
   - Environment variables: `PORT`, `MONGO_URI`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `CLIENT_URL` (set to your deployed frontend URL).
2. **Frontend (Vercel / Netlify):**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `VITE_API_URL` (set to your deployed backend URL + `/api`).
   - Add SPA fallback rewrite (`/* -> /index.html`) so React Router routes like `/menu` and `/admin/dashboard` work on direct reload.
