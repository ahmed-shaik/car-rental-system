const express = require("express");
const User = require("../models/User");
const router = express.Router();

// Register route
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("register", {
        error: "User already exists with this email",
      });
    }

    const user = new User({ name, email, password, phone });
    await user.save();
    req.session.userId = user._id;
    req.session.role = user.role;
    res.redirect("/");
  } catch (error) {
    console.error("Registration error:", error);
    res.render("register", { error: "Registration failed. Please try again." });
  }
});

// Login route
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });

    if (user) {
      req.session.userId = user._id;
      req.session.role = user.role;
      res.redirect("/");
    } else {
      res.render("login", { error: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.render("login", { error: "Login failed. Please try again." });
  }
});

// Logout route
router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
    }
    res.redirect("/");
  });
});

module.exports = router;
