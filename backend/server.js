// Use Google's public DNS servers to resolve domain names (for example, the database host).
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const cors = require("cors");

// Load environment variables from the .env file before reading settings like PORT.
require("dotenv").config();

// Import the authentication endpoints, such as sign-up and login.
const authRoutes = require("./routes/authRoutes");
const pizzaRoutes = require("./routes/pizzaRoutes");
const ingredientRoutes = require("./routes/ingredientRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Express handles HTTP requests; connectDB establishes the database connection.
const express = require("express");
const connectDB = require("./config/db");

// Create the Express application that will receive and respond to requests.
const app = express();

// Use the configured port, or port 5000 when no PORT is set in the environment.
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  "https://oibsip-frontend-snowy.vercel.app",
  process.env.CLIENT_URL
].filter(Boolean).map(origin => origin.replace(/\/$/, ""));

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));

// Parse JSON request bodies so route handlers can read values from req.body.
app.use(express.json());

// Send requests starting with /api/auth to the authentication routes.
app.use("/api/auth", authRoutes);
app.use("/api/pizzas", pizzaRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

// A simple endpoint to confirm that the API is reachable.
app.get("/", (req, res) => {
    res.send("Pizza Delivery API is running!");
});

// Connect to the database before accepting requests.
const startServer = async () => {
    await connectDB();

    // Start listening for HTTP requests only after the database connection succeeds.
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

// Begin the startup process.
startServer();