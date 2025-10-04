require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Doc = require("./models/Doc");
const auth = require("./middleware/auth");
const aiRoutes = require("./routes/ai");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(" MongoDB connected"))
  .catch(err => console.error(err));
const User = mongoose.model("User", new mongoose.Schema({
  name: String,
  email: String,
  password: String
}));

app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash });
  res.json(user);
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ msg: "No user" });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ msg: "Wrong password" });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user });
});

app.post("/api/docs", auth, async (req, res) => {
  const { title, content } = req.body;
  const summary = content.slice(0, 100) + "..."; // fake Gemini summary
  const tags = title.split(" ");
  const doc = await Doc.create({ title, content, summary, tags, user: req.user.id });
  res.json(doc);
});

app.get("/api/docs", auth, async (req, res) => {
  const docs = await Doc.find({ user: req.user.id });
  res.json(docs);
});

app.use("/api", aiRoutes);
app.get("/", (req, res) => res.send("Server running "));
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(" Server on port", PORT));
