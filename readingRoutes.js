const express = require("express");
const mongoose = require("mongoose");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

// Run a handler and turn any error into a JSON response
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};

router.post("/readings/fetch-now", handle(async (req, res) => {
  const reading = await Reading.create(await fetchWeather());
  res.status(201).json(reading);
}));

router.get("/readings/current", handle(async (req, res) => {
  const reading = await Reading.findOne().sort({ timestamp: -1 });
  if (!reading) return res.status(404).json({ error: "No readings yet" });
  res.json(reading);
}));

router.get("/readings/last24", handle(async (req, res) => {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  res.json(await Reading.find({ timestamp: { $gte: since } }).sort({ timestamp: -1 }));
}));

router.get("/readings", handle(async (req, res) => {
  res.json(await Reading.find().sort({ timestamp: -1 }));
}));

router.delete("/readings/:id", handle(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const deleted = await Reading.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Reading not found" });
  res.json({ message: "Reading deleted" });
}));

module.exports = router;
