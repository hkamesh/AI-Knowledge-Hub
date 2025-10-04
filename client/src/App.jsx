import React, { useState, useEffect } from "react";
import axios from "axios";
import AI from "./AI";
const API = "http://localhost:5000/api";
export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [docs, setDocs] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  async function login() {
    try {
      const res = await axios.post(API + "/login", { email, password: pass });
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
    } catch {
      alert("Login failed");
    }
  }
  async function register() {
    try {
      await axios.post(API + "/register", {
        name: email.split("@")[0],
        email,
        password: pass
      });
      login();
    } catch {
      alert("Register failed");
    }
  }
  async function loadDocs() {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(API + "/docs", { headers: { Authorization: `Bearer ${token}` } });
      setDocs(res.data);
    } catch (err) {
      console.log(err);
    }
  }
  async function createDoc() {
    const token = localStorage.getItem("token");
    if (!title || !content) return alert("Title and Content required");
    try {
      await axios.post(API + "/docs", { title, content }, { headers: { Authorization: `Bearer ${token}` } });
      setTitle("");
      setContent("");
      loadDocs();
    } catch {
      alert("Failed to create doc");
    }
  }
  useEffect(() => { if (user) loadDocs(); }, [user]);
  const themeClass = darkMode ? "dark" : "light";
  if (!user)
    return (
      <div style={{ ...styles.container, background: darkMode ? "#1a1a2e" : "#f0f2f5" }}>
        <h1 style={{ ...styles.header, color: darkMode ? "#fff" : "#222" }}>AI Knowledge Hub</h1>
        <input style={styles.input(darkMode)} placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input style={styles.input(darkMode)} placeholder="Password" type="password" value={pass} onChange={e => setPass(e.target.value)} />
        <div>
          <button style={styles.btn} onClick={login}>Login</button>
          <button style={styles.btn} onClick={register}>Register</button>
        </div>
        <button style={styles.toggle} onClick={() => setDarkMode(!darkMode)}>
          Toggle {darkMode ? "Light" : "Dark"} Mode
        </button>
      </div>
    );
  return (
    <div style={styles.appContainer(darkMode)}>
      <header style={styles.appHeader}>
        <h2>Welcome, {user.name}</h2>
        <button style={styles.toggle} onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </header>
      {/* Create Doc */}
      <section style={styles.section(darkMode)}>
        <h3>Create New Document</h3>
        <input style={styles.input(darkMode)} placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
        <textarea style={styles.textarea(darkMode)} placeholder="Content" value={content} onChange={e => setContent(e.target.value)} />
        <button style={styles.btn} onClick={createDoc}>Add Document</button>
      </section>
      {/* Your Docs */}
      <section style={styles.section(darkMode)}>
        <h3>Your Documents</h3>
        <div style={styles.grid}>
          {docs.map(d => (
            <div key={d._id} style={styles.card(darkMode)}>
              <h4>{d.title}</h4>
              <p>{d.summary}</p>
            </div>
          ))}
        </div>
      </section>
      {/* AI Section */}
      <section style={styles.section(darkMode)}>
        <AI token={localStorage.getItem("token")} />
      </section>
    </div>
  );
}
const styles = {
  container: {
    display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
    height: "100vh", padding: 20, transition: "0.3s"
  },
  header: { fontSize: 36, marginBottom: 20 },
  input: (dark) => ({
    display: "block", width: 300, padding: 10, margin: "10px 0",
    borderRadius: 8, border: "1px solid #ccc",
    background: dark ? "#2c2c54" : "#fff", color: dark ? "#fff" : "#000"
  }),
  textarea: (dark) => ({ display: "block", width: 300, padding: 10, margin: "10px 0", borderRadius: 8, border: "1px solid #ccc", height: 80, background: dark ? "#2c2c54" : "#fff", color: dark ? "#fff" : "#000" }),
  btn: {
    padding: "10px 20px", margin: "10px 5px 0 0", border: "none", borderRadius: 8,
    background: "linear-gradient(45deg, #6a11cb, #2575fc)", color: "#fff", cursor: "pointer",
    transition: "0.3s"
  },
  toggle: { marginTop: 15, padding: "6px 12px", cursor: "pointer", borderRadius: 5, border: "1px solid #888", background: "#eee" },
  appContainer: (dark) => ({ maxWidth: 1000, margin: "20px auto", padding: 20, fontFamily: "Arial, sans-serif", background: dark ? "#121212" : "#f4f4f9", color: dark ? "#fff" : "#222", transition: "0.3s" }),
  appHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 },
  section: (dark) => ({ marginBottom: 40, padding: 25, borderRadius: 15, background: dark ? "#1a1a2e" : "#fff", boxShadow: "0 5px 15px rgba(0,0,0,0.1)", transition: "0.3s" }),
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 20 },
  card: (dark) => ({
    padding: 20, borderRadius: 12, background: dark ? "#2c2c54" : "#f9f9f9",
    boxShadow: "0 5px 10px rgba(0,0,0,0.1)", transition: "0.3s",
    cursor: "pointer", hover: { transform: "scale(1.03)" }
  })
};
