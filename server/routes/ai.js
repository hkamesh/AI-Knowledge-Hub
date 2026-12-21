const express = require("express");
const Doc = require("../models/Doc");
const auth = require("../middleware/auth");
const router = express.Router();
router.use(auth);

router.post("/search", async (req, res, next) => {
  try {
    const query = typeof req.body.query === "string" ? req.body.query.trim().toLowerCase() : "";
    if (!query || query.length > 160) return res.status(400).json({ error: "Search query must be between 1 and 160 characters." });
    const docs = await Doc.find({ user: req.user.id }).sort({ updatedAt: -1 }).limit(500);
    const results = docs.filter(doc =>
      doc.title.toLowerCase().includes(query) ||
      doc.content.toLowerCase().includes(query) ||
      doc.tags.some(tag => tag.toLowerCase().includes(query))
    ).slice(0, 50);
    return res.json(results);
  } catch (error) { return next(error); }
});

router.post("/ask", async (req, res, next) => {
  try {
    const question = typeof req.body.question === "string" ? req.body.question.trim() : "";
    if (!question || question.length > 500) return res.status(400).json({ error: "Question must be between 1 and 500 characters." });
    const terms = [...new Set(question.toLowerCase().match(/[a-z0-9]{3,}/g) || [])].slice(0, 12);
    if (!terms.length) return res.json({ answer: "Please include a few specific words in your question.", sources: [] });
    const docs = await Doc.find({ user: req.user.id }).sort({ updatedAt: -1 }).limit(500);
    const matches = docs.filter(doc => {
      const searchable = [doc.title, doc.content, ...doc.tags].join(" ").toLowerCase();
      return terms.some(term => searchable.includes(term));
    }).slice(0, 5);
    if (!matches.length) return res.json({ answer: "I couldn't find a document containing those terms. Try a more specific keyword or add a relevant document.", sources: [] });
    const sources = matches.map(doc => ({ id: doc._id, title: doc.title }));
    const answer = matches.map(doc => "From \"" + doc.title + "\": " + (doc.summary || doc.content.slice(0, 400))).join("\n\n");
    return res.json({ answer, sources, mode: "keyword-based retrieval" });
  } catch (error) { return next(error); }
});
module.exports = router;
