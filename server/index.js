require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Doc = require("./models/Doc");
const User = require("./models/User");
const auth = require("./middleware/auth");
const aiRoutes = require("./routes/ai");

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",").map(value => value.trim()) : false }));
app.use(express.json({ limit: "1mb" }));
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

app.get("/health", (_req, res) => res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));

app.post("/api/register", asyncRoute(async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Name must be between 2 and 80 characters." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: "Enter a valid email address." });
  if (password.length < 8 || password.length > 128) return res.status(400).json({ error: "Password must be between 8 and 128 characters." });
  if (await User.findOne({ email })) return res.status(409).json({ error: "An account with this email already exists." });
  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashedPassword });
  return res.status(201).json({ user: { id: user._id, name: user.name, email: user.email } });
}));

app.post("/api/login", asyncRoute(async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ error: "Invalid email or password." });
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: user._id.toString(), expiresIn: "1d" });
  return res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
}));

app.get("/api/me", auth, asyncRoute(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: "User account not found." });
  return res.json({ id: user._id, name: user.name, email: user.email });
}));

app.get("/api/docs", auth, asyncRoute(async (req, res) => {
  const docs = await Doc.find({ user: req.user.id }).sort({ updatedAt: -1 });
  return res.json(docs);
}));

app.post("/api/docs", auth, asyncRoute(async (req, res) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const content = typeof req.body.content === "string" ? req.body.content.trim() : "";
  if (!title || title.length > 160) return res.status(400).json({ error: "Title is required and must be at most 160 characters." });
  if (!content || content.length > 100000) return res.status(400).json({ error: "Content is required and must be at most 100,000 characters." });
  const summary = content.length > 240 ? content.slice(0, 240).trimEnd() + "…" : content;
  const tags = [...new Set(title.toLowerCase().split(/\s+/).filter(word => word.length > 2))].slice(0, 12);
  const doc = await Doc.create({ title, content, summary, tags, user: req.user.id });
  return res.status(201).json(doc);
}));

app.delete("/api/docs/:id", auth, asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid document ID." });
  const deleted = await Doc.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!deleted) return res.status(404).json({ error: "Document not found." });
  return res.status(204).send();
}));

app.use("/api", aiRoutes);
app.get("/", (_req, res) => res.send("AI Knowledge Hub API is running."));
app.use((error, _req, res, _next) => {
  if (error && error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body." });
  if (error && error.code === 11000) return res.status(409).json({ error: "An account with this email already exists." });
  console.error(error);
  return res.status(500).json({ error: "Internal server error." });
});

async function start() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required.");
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must contain at least 32 characters.");
  await mongoose.connect(process.env.MONGO_URI);
  const port = Number(process.env.PORT || 5000);
  return app.listen(port, () => console.log("AI Knowledge Hub API listening on port " + port));
}
if (require.main === module) start().catch(error => { console.error("Failed to start API:", error.message); process.exit(1); });
module.exports = { app, start };
