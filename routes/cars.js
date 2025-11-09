const express = require("express");
const Car = require("../models/Car");
const Booking = require("../models/Booking");
const router = express.Router();

// Car details page
router.get("/:id", async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).send("Car not found");
    }
    res.render("car-details", {
      user: req.session.userId
        ? {
            _id: req.session.userId,
            role: req.session.role,
          }
        : null,
      car,
    });
  } catch (error) {
    res.status(500).send("Server error");
  }
});

// Book car
router.post("/:id/book", async (req, res) => {
  if (!req.session.userId) {
    return res.redirect("/login");
  }

  try {
    const { startDate, endDate } = req.body;
    const car = await Car.findById(req.params.id);

    if (!car || !car.available) {
      return res.status(400).send("Car not available");
    }

    // Calculate total price
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const totalPrice = days * car.pricePerDay;

    // Create booking
    const booking = new Booking({
      user: req.session.userId,
      car: req.params.id,
      startDate: start,
      endDate: end,
      totalPrice,
    });

    await booking.save();

    // Update car availability
    car.available = false;
    await car.save();

    res.redirect("/bookings");
  } catch (error) {
    res.status(500).send("Booking failed");
  }
});

module.exports = router;
