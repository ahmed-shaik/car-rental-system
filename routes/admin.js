const express = require("express");
const Car = require("../models/Car");
const Booking = require("../models/Booking");
const User = require("../models/User");
const router = express.Router();

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.session.role === "admin") {
    next();
  } else {
    res.status(403).send("Access denied");
  }
};

// Admin dashboard
router.get("/", isAdmin, async (req, res) => {
  try {
    const totalCars = await Car.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments();
    const recentBookings = await Booking.find()
      .populate("user")
      .populate("car")
      .sort({ createdAt: -1 })
      .limit(5);

    res.render("admin/dashboard", {
      user: {
        _id: req.session.userId,
        role: req.session.role,
      },
      stats: { totalCars, totalBookings, totalUsers },
      recentBookings,
    });
  } catch (error) {
    res.status(500).send("Server error");
  }
});

// Manage cars
router.get("/cars", isAdmin, async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.render("admin/cars", {
      user: {
        _id: req.session.userId,
        role: req.session.role,
      },
      cars,
    });
  } catch (error) {
    res.status(500).send("Server error");
  }
});

// Add car form
router.get("/cars/add", isAdmin, (req, res) => {
  res.render("admin/add-car", {
    user: {
      _id: req.session.userId,
      role: req.session.role,
    },
  });
});

// Add car
router.post("/cars", isAdmin, async (req, res) => {
  try {
    const car = new Car(req.body);
    await car.save();
    res.redirect("/admin/cars");
  } catch (error) {
    res.status(500).send("Failed to add car");
  }
});

// Edit car form
router.get("/cars/:id/edit", isAdmin, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    res.render("admin/edit-car", {
      user: {
        _id: req.session.userId,
        role: req.session.role,
      },
      car,
    });
  } catch (error) {
    res.status(500).send("Server error");
  }
});

// Update car
router.post("/cars/:id", isAdmin, async (req, res) => {
  try {
    await Car.findByIdAndUpdate(req.params.id, req.body);
    res.redirect("/admin/cars");
  } catch (error) {
    res.status(500).send("Failed to update car");
  }
});

// Delete car
router.post("/cars/:id/delete", isAdmin, async (req, res) => {
  try {
    await Car.findByIdAndDelete(req.params.id);
    res.redirect("/admin/cars");
  } catch (error) {
    res.status(500).send("Failed to delete car");
  }
});

// Manage bookings
router.get("/bookings", isAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user")
      .populate("car")
      .sort({ createdAt: -1 });

    res.render("admin/bookings", {
      user: {
        _id: req.session.userId,
        role: req.session.role,
      },
      bookings,
    });
  } catch (error) {
    res.status(500).send("Server error");
  }
});

// Manage users
router.get("/users", isAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.render("admin/users", {
      user: {
        _id: req.session.userId,
        role: req.session.role,
      },
      users,
    });
  } catch (error) {
    res.status(500).send("Server error");
  }
});

module.exports = router;
