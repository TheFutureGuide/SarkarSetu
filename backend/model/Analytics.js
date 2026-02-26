const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema({
  category: String,
  state: String,
  income: String,
  ration: String,
  timestamp: Date
});

module.exports = mongoose.model("Analytics", analyticsSchema);