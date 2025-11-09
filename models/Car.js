const mongoose = require("mongoose");

const carSchema = new mongoose.Schema({
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  type: { type: String, required: true },
  pricePerDay: { type: Number, required: true },
  features: [String],
  transmission: { type: String, required: true },
  fuelType: { type: String, required: true },
  seatingCapacity: { type: Number, required: true },
  imageLinks: [String],
  available: { type: Boolean, default: true },
  location: String,
});

module.exports = mongoose.model("Car", carSchema);
