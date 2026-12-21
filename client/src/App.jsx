import React, { useEffect, useState } from "react";
import axios from "axios";
import AI from "./AI";
const API = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [docs, setDocs] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");
  const headers = token ? { Authorization: "Bearer " + token } : {};

  async function loadDocs(activeToken = token) {
    if (!activeToken) return;
    const response = await axios.get(API + "/docs", { headers: { Authorization: "Bearer " + activeToken } });
    setDocs(response.data);
  }

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (!savedToken) return;
    axios.get(API + "/me", { headers: { Authorization: "Bearer " + savedToken } })
      .then(response => setUser(response.data))
      .catch(() => { localStorage.removeItem("token"); setUser(null); });
  }, []);

  useEffect(() => {
    if (user) loadDocs().catch(() => setError("Could not load your documents."));
  }, [user]);

  async function login() {
    setLoading(true); setError("");
    try {
      const response = await axios.post(API + "/login", { email, password });
      localStorage.setItem("token", response.data.token);
      setUser(response.data.user); setPassword("");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Check your details and try again.");
    } finally { setLoading(false); }
  }

  async function register() {
    setLoading(true); setError("");
    try {
      await axios.post(API + "/register", { name, email, password });
      const response = await axios.post(API + "/login", { email, password });
      localStorage.setItem("token", response.data.token);
      setUser(response.data.user); setPassword("");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  }

  async function createDoc() {
    setError("");
    if (!title.trim() || !content.trim()) return setError("Enter both a title and document content.");
    setLoading(true);
    try {
      await axios.post(API + "/docs", { title, content }, { headers });
      setTitle(""); setContent(""); await loadDocs();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save the document.");
    } finally { setLoading(false); }
  }

  async function deleteDoc(id) {
    setError("");
    try {
      await axios.delete(API + "/docs/" + id, { headers });
      setDocs(current => current.filter(doc => doc._id !== id));
    } catch (err) {
      setError(err.response?.data?.error || "Could not delete the document.");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null); setDocs([]); setError("");
  }

  const styles = {
    page: { minHeight: "100vh", padding: 24, boxSizing: "border-box", background: darkMode ? "#111827" : "#f3f4f6", color: darkMode ? "#f9fafb" : "#111827", fontFamily: "Arial, sans-serif" },
    panel: { maxWidth: 1000, margin: "0 auto 22px", padding: 24, borderRadius: 14, background: darkMode ? "#1f2937" : "#fff", boxShadow: "0 4px 18px rgba(0,0,0,.08)" },
    field: { display: "block", boxSizing: "border-box", width: "100%", maxWidth: 560, padding: 12, margin: "10px 0", borderRadius: 8, border: "1px solid #9ca3af", background: darkMode ? "#374151" : "#fff", color: darkMode ? "#fff" : "#111827" },
    button: { padding: "10px 16px", margin: "6px 8px 6px 0", border: 0, borderRadius: 8, background: "#4f46e5", color: "#fff", cursor: "pointer" },
    muted: { color: darkMode ? "#d1d5db" : "#4b5563" }
  };

  if (!user) return (
    <main style={styles.page}>
      <section style={{ ...styles.panel, maxWidth: 460, marginTop: "8vh" }}>
        <h1>AI Knowledge Hub</h1>
        <p style={styles.muted}>Your personal workspace for saving and finding useful documents.</p>
        <input style={styles.field} aria-label="Name" placeholder="Name (for registration)" value={name} onChange={event => setName(event.target.value)} />
        <input style={styles.field} aria-label="Email" placeholder="Email" type="email" value={email} onChange={event => setEmail(event.target.value)} />
        <input style={styles.field} aria-label="Password" placeholder="Password (minimum 8 characters)" type="password" value={password} onChange={event => setPassword(event.target.value)} />
        <button style={styles.button} disabled={loading} onClick={login}>Log in</button>
        <button style={styles.button} disabled={loading} onClick={register}>Create account</button>
        <button style={{ ...styles.button, background: "#6b7280" }} onClick={() => setDarkMode(value => !value)}>Toggle theme</button>
        {error && <p role="alert" style={{ color: "#dc2626" }}>{error}</p>}
      </section>
    </main>
  );

  return (
    <main style={styles.page}>
      <header style={{ ...styles.panel, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
        <div><h1>AI Knowledge Hub</h1><p style={styles.muted}>Welcome, {user.name}</p></div>
        <div>
          <button style={styles.button} onClick={() => setDarkMode(value => !value)}>Toggle theme</button>
          <button style={{ ...styles.button, background: "#6b7280" }} onClick={logout}>Log out</button>
        </div>
      </header>
      <section style={styles.panel}>
        <h2>Create a document</h2>
        <input style={styles.field} placeholder="Document title" value={title} onChange={event => setTitle(event.target.value)} />
        <textarea style={{ ...styles.field, minHeight: 150 }} placeholder="Paste your notes or document content..." value={content} onChange={event => setContent(event.target.value)} />
        <button style={styles.button} disabled={loading} onClick={createDoc}>Save document</button>
      </section>
      <section style={styles.panel}>
        <h2>Your documents ({docs.length})</h2>
        {docs.length === 0 && <p style={styles.muted}>No documents yet. Add your first document above.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
          {docs.map(doc => <article key={doc._id} style={{ padding: 16, borderRadius: 10, border: "1px solid #9ca3af" }}>
            <h3>{doc.title}</h3><p style={styles.muted}>{doc.summary}</p>
            <button style={{ ...styles.button, background: "#b91c1c" }} onClick={() => deleteDoc(doc._id)}>Delete</button>
          </article>)}
        </div>
      </section>
      <section style={styles.panel}><AI token={token} /></section>
      {error && <p role="alert" style={{ ...styles.panel, color: "#dc2626" }}>{error}</p>}
    </main>
  );
}
