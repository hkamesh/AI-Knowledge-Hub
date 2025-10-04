import React, { useState } from "react";
import axios from "axios";
const API="http://localhost:5000/api";

export default function AI({token}){
  const [query,setQuery]=useState("");
  const [searchResults,setSearchResults]=useState([]);
  const [question,setQuestion]=useState("");
  const [answer,setAnswer]=useState("");

  const searchDocs=async()=>{
    const res = await axios.post(API+"/search",{query},{headers:{Authorization:`Bearer ${token}`}});
    setSearchResults(res.data);
  };

  const askQuestion=async()=>{
    const res = await axios.post(API+"/ask",{question},{headers:{Authorization:`Bearer ${token}`}});
    setAnswer(res.data.answer);
  };

  return (
    <div style={{marginTop:20}}>
      <h3>Semantic Search</h3>
      <input placeholder="Search docs..." value={query} onChange={e=>setQuery(e.target.value)} />
      <button onClick={searchDocs}>Search</button>
      <div>
        {searchResults.map(d=>(
          <div key={d._id} style={{border:"1px solid #ccc",margin:"5px",padding:"5px"}}>
            <b>{d.title}</b><p>{d.summary}</p>
          </div>
        ))}
      </div>

      <h3>AI Q&A</h3>
      <input placeholder="Ask a question..." value={question} onChange={e=>setQuestion(e.target.value)} />
      <button onClick={askQuestion}>Ask</button>
      <p><b>Answer:</b> {answer}</p>
    </div>
  );
}
