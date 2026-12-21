const mongoose = require("mongoose");
const docSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  content: { type: String, required: true, maxlength: 100000 },
  summary: { type: String, default: "" },
  tags: { type: [String], default: [] },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true });
module.exports = mongoose.models.Doc || mongoose.model("Doc", docSchema);
