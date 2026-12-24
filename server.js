const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const readingRoutes = require("./routes/readingRoutes");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", readingRoutes);

async function fetchAndStore() {
  try {
    const reading = await Reading.create(await fetchWeather());
    console.log("Stored:", reading.temperature, "°C", reading.humidity, "%");
  } catch (err) {
    console.error("Automatic fetch failed:", err.message);
  }
}

mongoose.connect(MONGODB_URI, { dbName: "WeatherDB" })
  .then(() => {
    console.log("Connected to MongoDB");
    fetchAndStore(); // one reading at startup
    setInterval(fetchAndStore, 60 * 60 * 1000); // then every hour
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
