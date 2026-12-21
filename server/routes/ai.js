const express = require("express");
const Doc = require("../models/Doc");
const auth = require("../middleware/auth");
const router = express.Router();
router.use(auth);

router.post("/search", async (req, res, next) => {
  try {
    const query = typeof req.body.query === "string" ? req.body.query.trim() : "";
    if (!query || query.length > 160) return res.status(400).json({ error: "Search query must be between 1 and 160 characters." });
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(escaped, "i");
    const results = await Doc.find({ user: req.user.id, $or: [{ title: pattern }, { content: pattern }, { tags: pattern }] })
      .sort({ updatedAt: -1 }).limit(50);
    return res.json(results);
  } catch (error) { return next(error); }
});

router.post("/ask", async (req, res, next) => {
  try {
    const question = typeof req.body.question === "string" ? req.body.question.trim() : "";
    if (!question || question.length > 500) return res.status(400).json({ error: "Question must be between 1 and 500 characters." });
    const terms = [...new Set(question.toLowerCase().match(/[a-z0-9]{3,}/g) || [])].slice(0, 12);
    if (!terms.length) return res.json({ answer: "Please include a few specific words in your question.", sources: [] });
    const pattern = new RegExp(terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "i");
    const docs = await Doc.find({ user: req.user.id, $or: [{ title: pattern }, { content: pattern }, { tags: pattern }] })
      .sort({ updatedAt: -1 }).limit(5);
    if (!docs.length) return res.json({ answer: "I couldn't find a document containing those terms. Try a more specific keyword or add a relevant document.", sources: [] });
    const sources = docs.map(doc => ({ id: doc._id, title: doc.title }));
    const answer = docs.map(doc => "From \"" + doc.title + "\": " + (doc.summary || doc.content.slice(0, 400))).join("\n\n");
    return res.json({ answer, sources, mode: "keyword-based retrieval" });
  } catch (error) { return next(error); }
});
module.exports = router;
