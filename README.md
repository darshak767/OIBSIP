# PizzaHub - Food Delivery App

PizzaHub is a full-stack pizza delivery website built with React, Express.js, and MongoDB. It includes a responsive restaurant landing page, account registration and login, email verification, a JWT-protected dashboard, and public/admin pizza APIs.

## Features

- Modern, responsive pizza restaurant landing page
- Featured pizza cards and restaurant information
- User registration with password validation
- Email verification through a secure token
- Login with JWT authentication
- Protected customer dashboard
- Public pizza listing and pizza detail APIs
- Admin-only pizza create, update, and delete APIs
- Search and category filtering for pizzas

## Tech Stack

### Frontend

- React 19
- React Router
- Vite
- Vanilla CSS

### Backend

- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Tokens
- bcryptjs
- Nodemailer
- CORS

## Project Structure

```text
Food Delivery app/
|-- frontend/
|   |-- public/
|   `-- src/
|       |-- components/
|       |-- pages/
|       |-- services/
|       |-- App.jsx
|       `-- main.jsx
|-- backend/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- utils/
|   `-- server.js
`-- README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB Atlas cluster or a local MongoDB instance
- An email account that can be used with Nodemailer

## Installation

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd "Food Delivery app"
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

```bash
cd ../backend
npm install
```

## Environment Variables

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pizzahub
JWT_SECRET=your_secure_jwt_secret
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_app_password
```

If a frontend `.env` file is used, place it inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

`VITE_API_URL` is optional locally because the frontend defaults to `http://localhost:5000/api`.

> Never commit real database credentials, JWT secrets, or email passwords to Git.

## Running the Application

Start the backend from the `backend` directory:

```bash
cd backend
node server.js
```

The API will run at `http://localhost:5000`.

In another terminal, start the frontend from the `frontend` directory:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in a browser.

## Available Scripts

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

### Backend

| Command | Description |
| --- | --- |
| `node server.js` | Start the Express/MongoDB server |

## API Routes

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Login and receive a JWT |
| `GET` | `/api/auth/verify-email/:token` | Verify a user's email |

### Pizzas

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/pizzas` | Public | List available pizzas |
| `GET` | `/api/pizzas/:id` | Public | Get one available pizza |
| `POST` | `/api/pizzas` | Admin | Create a pizza |
| `PUT` | `/api/pizzas/:id` | Admin | Update a pizza |
| `DELETE` | `/api/pizzas/:id` | Admin | Delete a pizza |

The pizza list supports optional `search` and `category` query parameters:

```text
GET /api/pizzas?search=margherita
GET /api/pizzas?category=veg
GET /api/pizzas?search=cheese&category=veg
```

Admin routes require an `Authorization: Bearer <token>` header. The authenticated user must have an admin role.

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Landing page |
| `/login` | User login |
| `/register` | User registration |
| `/verify-email/:token` | Email verification |
| `/dashboard` | JWT-protected customer dashboard |

## Email Verification

Registration creates a verification token that expires after 15 minutes. The backend sends a verification link in email and stores the token in MongoDB. A user must verify the email address before login is allowed.

## Production Notes

Before deploying:

- Replace local CORS and verification URL values with production URLs.
- Use HTTPS and a secure, randomly generated JWT secret.
- Store environment variables through the hosting provider.
- Configure a MongoDB Atlas IP allowlist or network access rules.
- Use a verified email provider and app-specific credentials.
- Replace sample testimonial content with genuine customer feedback.

## License

This project is currently without a declared license.
