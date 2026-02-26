const mongoose = require("mongoose");

const schemeSchema = new mongoose.Schema({
  name: String,
  category: String,
  state: String,
  description: String,
  eligibility: String
});

module.exports = mongoose.model("Scheme", schemeSchema);