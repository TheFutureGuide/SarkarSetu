const express = require("express");
const router = express.Router();
const Analytics = require("../model/Analytics");

router.post("/save", async (req, res) => {
  await Analytics.create(req.body);
  res.json({ success: true });
});

module.exports = router;