require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const path = require("path");

const app = express();

// Fix deprecation warnings
mongoose.set("strictQuery", false);

// MongoDB Atlas connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI is not defined in environment variables");
  process.exit(1);
}

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// MongoDB connection events
mongoose.connection.on("connected", () => {
  console.log("✅ Connected to MongoDB Atlas");
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB connection error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.log("⚠️ MongoDB disconnected");
});

// Models
const User = mongoose.model(
  "User",
  new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    role: { type: String, default: "user" },
    createdAt: { type: Date, default: Date.now },
  })
);

const Car = mongoose.model(
  "Car",
  new mongoose.Schema({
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
    createdAt: { type: Date, default: Date.now },
  })
);

const Booking = mongoose.model(
  "Booking",
  new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true },
    status: { type: String, default: "confirmed" },
    createdAt: { type: Date, default: Date.now },
  })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "car_rental_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Set view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Authentication middleware
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect("/login");
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.session.userId || req.session.role !== "admin") {
    return res.status(403).render("error", {
      user: req.session.userId
        ? {
            _id: req.session.userId,
            role: req.session.role,
          }
        : null,
      message: "Access Denied - Admin Only",
      error: { status: 403 },
    });
  }
  next();
};

// Sample data initialization
async function initializeSampleData() {
  try {
    console.log("🔄 Initializing sample data...");

    const carCount = await Car.countDocuments();
    if (carCount === 0) {
      const sampleCars = [
        {
          make: "Toyota",
          model: "Camry",
          year: 2023,
          type: "Sedan",
          pricePerDay: 45,
          features: ["AC", "Bluetooth", "GPS", "Leather Seats"],
          transmission: "Automatic",
          fuelType: "Petrol",
          seatingCapacity: 5,
          imageLinks: [
            "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=500",
          ],
          available: true,
          location: "Downtown",
        },
        {
          make: "Honda",
          model: "CR-V",
          year: 2023,
          type: "SUV",
          pricePerDay: 60,
          features: ["AC", "Bluetooth", "GPS", "Sunroof"],
          transmission: "Automatic",
          fuelType: "Petrol",
          seatingCapacity: 7,
          imageLinks: [
            "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=500",
          ],
          available: true,
          location: "Airport",
        },
        {
          make: "BMW",
          model: "3 Series",
          year: 2023,
          type: "Luxury",
          pricePerDay: 85,
          features: [
            "AC",
            "Bluetooth",
            "GPS",
            "Leather Seats",
            "Sunroof",
            "Premium Sound",
          ],
          transmission: "Automatic",
          fuelType: "Petrol",
          seatingCapacity: 5,
          imageLinks: [
            "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=500",
          ],
          available: true,
          location: "City Center",
        },
        {
          make: "Tesla",
          model: "Model 3",
          year: 2023,
          type: "Electric",
          pricePerDay: 75,
          features: [
            "AC",
            "Bluetooth",
            "GPS",
            "Autopilot",
            "Premium Sound",
            "Wireless Charging",
          ],
          transmission: "Automatic",
          fuelType: "Electric",
          seatingCapacity: 5,
          imageLinks: [
            "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=500",
          ],
          available: true,
          location: "Tech Park",
        },
        {
          make: "Ford",
          model: "Mustang",
          year: 2023,
          type: "Sports",
          pricePerDay: 95,
          features: ["AC", "Bluetooth", "GPS", "Sport Mode", "Premium Sound"],
          transmission: "Manual",
          fuelType: "Petrol",
          seatingCapacity: 4,
          imageLinks: [
            "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=500",
          ],
          available: true,
          location: "Sports Complex",
        },
        {
          make: "Mercedes",
          model: "E-Class",
          year: 2023,
          type: "Luxury",
          pricePerDay: 110,
          features: [
            "AC",
            "Bluetooth",
            "GPS",
            "Massage Seats",
            "Premium Sound",
            "Panoramic Sunroof",
          ],
          transmission: "Automatic",
          fuelType: "Petrol",
          seatingCapacity: 5,
          imageLinks: [
            "https://images.unsplash.com/photo-1563720223485-40d6d88bd5c6?w=500",
          ],
          available: true,
          location: "Luxury Hub",
        },
      ];
      await Car.insertMany(sampleCars);
      console.log("✅ Sample cars added to database");
    } else {
      console.log("✅ Cars already exist in database");
    }

    // Create admin user from environment variables
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error("❌ Admin credentials not found in environment variables");
      return;
    }

    let existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const adminUser = new User({
        name: "System Administrator",
        email: adminEmail,
        password: adminPassword,
        phone: "+1234567890",
        role: "admin",
      });
      await adminUser.save();
      console.log("✅ Admin user created from environment variables");
      console.log(`📧 Admin Email: ${adminEmail}`);
      console.log(`🔑 Admin Password: ${adminPassword}`);
    } else {
      console.log("✅ Admin user already exists");
    }
  } catch (error) {
    console.error("❌ Error initializing sample data:", error);
  }
}

// Routes

// Home page
app.get("/", async (req, res) => {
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
    console.error("Home page error:", error);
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

// Login pages
app.get("/login", (req, res) => {
  if (req.session.userId) return res.redirect("/");
  res.render("login", { error: null });
});

app.get("/register", (req, res) => {
  if (req.session.userId) return res.redirect("/");
  res.render("register", { error: null });
});

// Auth routes
app.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user is trying to register as admin
    if (email === process.env.ADMIN_EMAIL) {
      return res.render("register", {
        error: "Cannot register with admin email",
      });
    }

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

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });

    if (user) {
      req.session.userId = user._id;
      req.session.role = user.role;

      // Redirect based on role
      if (user.role === "admin") {
        res.redirect("/admin");
      } else {
        res.redirect("/");
      }
    } else {
      res.render("login", { error: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.render("login", { error: "Login failed. Please try again." });
  }
});

app.get("/auth/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
    }
    res.redirect("/");
  });
});

// User Routes (require authentication)
app.get("/cars", async (req, res) => {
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
    console.error("Cars page error:", error);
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

app.get("/cars/:id", async (req, res) => {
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
    console.error("Car details error:", error);
    res.status(500).send("Server error");
  }
});

app.post("/cars/:id/book", requireAuth, async (req, res) => {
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
    console.error("Booking error:", error);
    res.status(500).send("Booking failed");
  }
});

app.get("/bookings", requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.session.userId })
      .populate("car")
      .sort({ createdAt: -1 });

    res.render("bookings", {
      user: {
        _id: req.session.userId,
        role: req.session.role,
      },
      bookings,
    });
  } catch (error) {
    console.error("Bookings page error:", error);
    res.render("bookings", {
      user: {
        _id: req.session.userId,
        role: req.session.role,
      },
      bookings: [],
    });
  }
});

app.post("/bookings/:id/cancel", requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("car");

    if (!booking || booking.user.toString() !== req.session.userId) {
      return res.status(404).send("Booking not found");
    }

    // Update car availability
    await Car.findByIdAndUpdate(booking.car._id, { available: true });

    // Remove booking
    await Booking.findByIdAndDelete(req.params.id);

    res.redirect("/bookings");
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).send("Cancellation failed");
  }
});

app.get("/profile", requireAuth, (req, res) => {
  res.render("profile", {
    user: {
      _id: req.session.userId,
      role: req.session.role,
    },
  });
});

// Admin Routes (require admin role)
app.get("/admin", requireAdmin, async (req, res) => {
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
    console.error("Admin dashboard error:", error);
    res.status(500).send("Server error");
  }
});

// Admin Cars Management
app.get("/admin/cars", requireAdmin, async (req, res) => {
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
    console.error("Admin cars error:", error);
    res.status(500).send("Server error");
  }
});

app.get("/admin/cars/add", requireAdmin, (req, res) => {
  res.render("admin/add-car", {
    user: {
      _id: req.session.userId,
      role: req.session.role,
    },
  });
});

app.post("/admin/cars", requireAdmin, async (req, res) => {
  try {
    const carData = {
      ...req.body,
      features: req.body.features
        ? req.body.features.split(",").map((f) => f.trim())
        : [],
      imageLinks: req.body.imageLinks ? [req.body.imageLinks] : [],
    };

    const car = new Car(carData);
    await car.save();
    res.redirect("/admin/cars");
  } catch (error) {
    console.error("Add car error:", error);
    res.status(500).send("Failed to add car");
  }
});

app.get("/admin/cars/:id/edit", requireAdmin, async (req, res) => {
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
    console.error("Edit car error:", error);
    res.status(500).send("Server error");
  }
});

app.post("/admin/cars/:id", requireAdmin, async (req, res) => {
  try {
    const carData = {
      ...req.body,
      features: req.body.features
        ? req.body.features.split(",").map((f) => f.trim())
        : [],
      imageLinks: req.body.imageLinks ? [req.body.imageLinks] : [],
      available: req.body.available === "on",
    };

    await Car.findByIdAndUpdate(req.params.id, carData);
    res.redirect("/admin/cars");
  } catch (error) {
    console.error("Update car error:", error);
    res.status(500).send("Failed to update car");
  }
});

app.post("/admin/cars/:id/delete", requireAdmin, async (req, res) => {
  try {
    await Car.findByIdAndDelete(req.params.id);
    res.redirect("/admin/cars");
  } catch (error) {
    console.error("Delete car error:", error);
    res.status(500).send("Failed to delete car");
  }
});

// Admin Bookings Management
app.get("/admin/bookings", requireAdmin, async (req, res) => {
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
    console.error("Admin bookings error:", error);
    res.status(500).send("Server error");
  }
});

// Admin Users Management
app.get("/admin/users", requireAdmin, async (req, res) => {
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
    console.error("Admin users error:", error);
    res.status(500).send("Server error");
  }
});

//modified form here
// Additional Pages Routes
app.get("/about", (req, res) => {
  res.render("about", {
    user: req.session.userId
      ? {
          _id: req.session.userId,
          role: req.session.role,
        }
      : null,
  });
});

app.get("/contact", (req, res) => {
  res.render("contact", {
    user: req.session.userId
      ? {
          _id: req.session.userId,
          role: req.session.role,
        }
      : null,
  });
});

app.get("/services", (req, res) => {
  res.render("services", {
    user: req.session.userId
      ? {
          _id: req.session.userId,
          role: req.session.role,
        }
      : null,
  });
});

// Error page route
app.get("/error", (req, res) => {
  res.render("error", {
    user: req.session.userId
      ? {
          _id: req.session.userId,
          role: req.session.role,
        }
      : null,
    message: "Something went wrong",
    error: { status: 500 },
  });
});

// 404 handler - Page Not Found
app.use((req, res) => {
  res.status(404).render("error", {
    user: req.session.userId
      ? {
          _id: req.session.userId,
          role: req.session.role,
        }
      : null,
    message: "Page Not Found",
    error: { status: 404 },
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error handler:", err);

  // Set default error message and status
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).render("error", {
    user: req.session.userId
      ? {
          _id: req.session.userId,
          role: req.session.role,
        }
      : null,
    message: message,
    error: { status: status },
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📊 Database: MongoDB Atlas`);
  await initializeSampleData();
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down gracefully...");
  await mongoose.connection.close();
  console.log("✅ MongoDB connection closed");
  process.exit(0);
});
