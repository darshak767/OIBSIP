const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const { hash } = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/user");

const seedAdmin = async () => {
  try {
    const name = (process.env.ADMIN_NAME || "PizzaHub Admin").trim();
    const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";

    if (!email || !password) {
      console.error(
        "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required."
      );
      process.exit(1);
    }

    if (password.length < 6) {
      console.error("ADMIN_PASSWORD must be at least 6 characters.");
      process.exit(1);
    }

    await connectDB();

    const hashedPassword = await hash(password, 10);
    const existing = await User.findOne({ email });

    if (existing) {
      existing.name = name;
      existing.password = hashedPassword;
      existing.role = "admin";
      existing.isEmailVerified = true;
      existing.verificationToken = null;
      existing.verificationTokenExpires = null;
      await existing.save();
      console.log(`Admin account updated for ${email}`);
    } else {
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: "admin",
        isEmailVerified: true,
      });
      console.log(`Admin account created for ${email}`);
    }

    process.exit(0);
  } catch (error) {
    console.error("Admin seeding failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();
