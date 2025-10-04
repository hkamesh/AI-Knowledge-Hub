const express = require("express");
const router = express.Router();
const Doc = require("../models/Doc"); // We'll create a separate Doc model file
const auth = require("../middleware/auth"); // auth middleware
router.post("/search", auth, async (req,res)=>{
  const {query} = req.body;
  const docs = await Doc.find({user:req.user.id});
  const results = docs.filter(d =>
    d.title.toLowerCase().includes(query.toLowerCase()) ||
    d.content.toLowerCase().includes(query.toLowerCase()) ||
    d.tags.some(t=>t.toLowerCase().includes(query.toLowerCase()))
  );
  res.json(results);
});

router.post("/ask", auth, async (req, res) => {
  const { question } = req.body;
  const docs = await Doc.find({ user: req.user.id });
  if (!question) return res.json({ answer: "Please ask a question." });
  const keywords = question.toLowerCase().split(" ").filter(k => k.length > 2);

  const matched = docs.find(d =>
    keywords.some(k =>
      d.title.toLowerCase().includes(k) ||
      d.content.toLowerCase().includes(k)
    )
  );

  const answer = matched
    ? `Based on "${matched.title}": ${matched.summary}`
    : "Sorry, no matching info found.";

  res.json({ answer });
});

module.exports = router;
