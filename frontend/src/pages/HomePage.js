import React, { useState, useEffect, useCallback } from "react";
import debounce from "lodash/debounce";

export default function HomePage() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const fetchPrediction = useCallback(
    debounce(async (currentPrompt) => {
      if (!currentPrompt.trim()) {
        setResult(null);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch("http://localhost:8000/classify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: currentPrompt }),
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        setResult(data);
      } catch (err) {
        setError("Failed to classify prompt: " + err.message);
      } finally {
        setLoading(false);
      }
    }, 300), 
    []
  );

 
  useEffect(() => {
    fetchPrediction(prompt);
    return () => fetchPrediction.cancel(); 
  }, [prompt, fetchPrediction]);

  
  const handleChange = (e) => {
    setPrompt(e.target.value);
    setError("");
  };

  
  const handleSubmit = (e) => {
    e.preventDefault();
    fetchPrediction(prompt); 
  };


  const mainBlockStyle = {
    backgroundColor: "#0d1b2a",
    width: "100%",
    minHeight: "100vh",
    marginLeft: "auto",
    marginRight: "auto",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
    fontFamily: "sans-serif",
    color: "#fff",
  };

  const formStyle = {
    width: "60%",
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    gap: "12px",
  };

  const inputStyle = {
    flex: 1,
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#415a77",
    color: "#fff",
    border: "none",
    outline: "none",
    padding: "0 12px",
    fontSize: "16px",
  };

  const buttonStyle = {
    backgroundColor: "#415a77",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 20px",
    cursor: "pointer",
    fontSize: "16px",
    transition: "0.2s all",
  };

  const resultBoxStyle = {
    marginTop: "20px",
    backgroundColor: "#fff",
    color: "#264653",
    borderRadius: "10px",
    padding: "15px 20px",
    width: "60%",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  };

  // --- 6. Render ---
  return (
    <div style={mainBlockStyle}>
      <style>{`
        input::placeholder {
          color: #fff;
          opacity: 1; 
        }
      `}</style>
      <h1 style={{ marginBottom: "20px" }}>Prompt Categorization (Live)</h1>
      <form style={formStyle} onSubmit={handleSubmit}>
        <input
          type="text"
          style={inputStyle}
          value={prompt}
          onChange={handleChange}
          placeholder="Enter your prompt..."
        />
        <button style={buttonStyle} type="submit" disabled={loading}>
          {loading ? "Classifying..." : "Classify"}
        </button>
      </form>

      {error && <div style={{ color: "#fff", marginTop: "15px" }}>{error}</div>}

      {result && (
        <div style={resultBoxStyle}>
          <h3>Result:</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
