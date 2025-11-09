// Parallax effect
document.addEventListener("scroll", () => {
  const scrolled = window.pageYOffset;
  const parallax = document.querySelector(".parallax");
  if (parallax) {
    parallax.style.transform = `translateY(${scrolled * 0.5}px)`;
  }
});

// Glassmorphism mouse effect
document.addEventListener("mousemove", (e) => {
  const cards = document.querySelectorAll(".glass-card");
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);
  });
});

// Search and filter functionality
function filterCars() {
  const search = document.getElementById("search").value.toLowerCase();
  const typeFilter = document.getElementById("typeFilter").value;
  const priceFilter = document.getElementById("priceFilter").value;
  const transmissionFilter =
    document.getElementById("transmissionFilter").value;

  const cars = document.querySelectorAll(".car-card");

  cars.forEach((car) => {
    const carType = car.getAttribute("data-type");
    const carPrice = parseInt(car.getAttribute("data-price"));
    const carTransmission = car.getAttribute("data-transmission");
    const carName = car.getAttribute("data-name").toLowerCase();

    const matchesSearch = carName.includes(search);
    const matchesType = !typeFilter || carType === typeFilter;
    const matchesTransmission =
      !transmissionFilter || carTransmission === transmissionFilter;
    let matchesPrice = true;

    if (priceFilter) {
      const [min, max] = priceFilter.split("-").map(Number);
      matchesPrice = carPrice >= min && carPrice <= max;
    }

    if (matchesSearch && matchesType && matchesPrice && matchesTransmission) {
      car.style.display = "block";
    } else {
      car.style.display = "none";
    }
  });
}

// Date validation for booking
function validateDates() {
  const startDate = new Date(document.getElementById("startDate").value);
  const endDate = new Date(document.getElementById("endDate").value);
  const today = new Date();

  if (startDate < today) {
    alert("Start date cannot be in the past");
    return false;
  }

  if (endDate <= startDate) {
    alert("End date must be after start date");
    return false;
  }

  return true;
}

// Initialize tooltips
document.addEventListener("DOMContentLoaded", function () {
  var tooltipTriggerList = [].slice.call(
    document.querySelectorAll('[data-bs-toggle="tooltip"]')
  );
  var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });
});
