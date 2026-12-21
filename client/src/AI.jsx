import React, { useState } from "react";
import axios from "axios";
const API = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

export default function AI({ token }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const headers = { Authorization: "Bearer " + token };

  async function searchDocs() {
    if (!query.trim()) return setError("Enter a search term.");
    setLoading(true); setError("");
    try {
      const response = await axios.post(API + "/search", { query }, { headers });
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.error || "Search failed. Please try again.");
    } finally { setLoading(false); }
  }

  async function askQuestion() {
    if (!question.trim()) return setError("Enter a question.");
    setLoading(true); setError("");
    try {
      const response = await axios.post(API + "/ask", { question }, { headers });
      setAnswer(response.data.answer);
      setSources(response.data.sources || []);
    } catch (err) {
      setError(err.response?.data?.error || "Question failed. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <div style={{ marginTop: 12 }}>
      <h2>Search your documents</h2>
      <p>Search matches words in document titles, content, and tags.</p>
      <input aria-label="Search documents" placeholder="Search documents..." value={query} onChange={event => setQuery(event.target.value)} />
      <button onClick={searchDocs} disabled={loading}>Search</button>
      {results.map(doc => <article key={doc._id} style={{ border: "1px solid #ccc", borderRadius: 8, margin: 8, padding: 12 }}><b>{doc.title}</b><p>{doc.summary}</p></article>)}
      <h2>Ask your documents</h2>
      <p>Retrieve relevant excerpts using keyword-based matching. This is not an LLM-generated answer.</p>
      <input aria-label="Ask a question" placeholder="Ask about your documents..." value={question} onChange={event => setQuestion(event.target.value)} />
      <button onClick={askQuestion} disabled={loading}>Ask</button>
      {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}
      {answer && <section aria-live="polite"><b>Retrieved excerpts</b><p style={{ whiteSpace: "pre-wrap" }}>{answer}</p>{sources.length > 0 && <small>Sources: {sources.map(source => source.title).join(", ")}</small>}</section>}
    </div>
  );
}
