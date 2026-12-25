const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const User = require("../models/user");
const { hash, compare } = require("bcryptjs");
const { sign } = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (userId) => {
  return sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Register User
const registerUser = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser?.isEmailVerified) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenExpires = Date.now() + 15 * 60 * 1000;
    let user = existingUser;

    if (user) {
      user.verificationToken = verificationToken;
      user.verificationTokenExpires = verificationTokenExpires;
      await user.save();
    } else {
      const hashedPassword = await hash(password, 10);
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "customer",
        verificationToken,
        verificationTokenExpires,
      });
    }

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const verificationLink = `${clientUrl}/verify-email/${verificationToken}`;

    await sendEmail({
      email: user.email,
      subject: "Verify Your PizzaHub Account",
      html: `
    <h2>Welcome to PizzaHub!</h2>
    <p>Click the link below to verify your email address.</p>
    <a href="${verificationLink}">Verify Email</a>
    <p>This link expires in 15 minutes.</p>
  `,
    });

    res.status(201).json({
      message:
        "Registration successful. Please check your email to verify your account.",
    });
  } catch (error) {
    console.error("Register user error:", error);
    res.status(500).json({
      message: "Unable to complete registration. Please try again.",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in.",
      });
    }

    const isMatch = await compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login user error:", error);
    res.status(500).json({ message: "Unable to log in. Please try again." });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({
      verificationToken: req.params.token,
      verificationTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired verification link",
      });
    }

    user.isEmailVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpires = null;

    await user.save();

    res.status(200).json({
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Verify email error:", error);
    res.status(500).json({
      message: "Unable to verify email. Please try again.",
    });
  }
};

// Get currently authenticated user profile
const getMe = async (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isEmailVerified: req.user.isEmailVerified,
      createdAt: req.user.createdAt,
    },
  });
};

module.exports = {
  registerUser,
  loginUser,
  verifyEmail,
  getMe,
};
