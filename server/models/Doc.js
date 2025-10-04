const mongoose = require("mongoose");

const DocSchema = new mongoose.Schema({
  title: String,
  content: String,
  summary: String,
  tags: [String],
  user: String
});

module.exports = mongoose.model("Doc", DocSchema);
