const express = require("express");
const Car = require("../models/Car");
const router = express.Router();

// Home page
router.get("/", async (req, res) => {
  try {
    const featuredCars = await Car.find({ available: true }).limit(3);
    res.render("index", {
      user: req.session.userId
        ? {
            _id: req.session.userId,
            role: req.session.role,
          }
        : null,
      featuredCars,
    });
  } catch (error) {
    res.render("index", {
      user: req.session.userId
        ? {
            _id: req.session.userId,
            role: req.session.role,
          }
        : null,
      featuredCars: [],
    });
  }
});

// Login page
router.get("/login", (req, res) => {
  if (req.session.userId) {
    return res.redirect("/");
  }
  res.render("login", { error: null });
});

// Register page
router.get("/register", (req, res) => {
  if (req.session.userId) {
    return res.redirect("/");
  }
  res.render("register", { error: null });
});

// Cars page
router.get("/cars", async (req, res) => {
  try {
    const cars = await Car.find({ available: true });
    res.render("cars", {
      user: req.session.userId
        ? {
            _id: req.session.userId,
            role: req.session.role,
          }
        : null,
      cars,
    });
  } catch (error) {
    res.render("cars", {
      user: req.session.userId
        ? {
            _id: req.session.userId,
            role: req.session.role,
          }
        : null,
      cars: [],
    });
  }
});

// Profile page
router.get("/profile", (req, res) => {
  if (!req.session.userId) {
    return res.redirect("/login");
  }
  res.render("profile", {
    user: {
      _id: req.session.userId,
      role: req.session.role,
    },
  });
});

module.exports = router;
