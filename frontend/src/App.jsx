import { useState } from "react";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    Age: 22,
    Gender: "Male",
    Stream: "Science",
    Preferred_Work_Style: "Team",
    DreamCareer: "Software Engineer",
    Math_Score: 80,
    Science_Score: 78,
    Language_Score: 72,
    Skill_Programming: 8.2,
    Skill_Design: 4.5,
    Skill_Communication: 6.8,
    Skill_ProblemSolving: 7.9,
    Interest_Technology: 9.0,
    Interest_Art: 2.0,
    Interest_Business: 6.5,
    Interest_Healthcare: 3.0,
    Openness: 0.68,
    Conscientiousness: 0.62,
    Extroversion: 0.53,
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResults([]);

    try {
      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          Age: Number(formData.Age),
          Math_Score: Number(formData.Math_Score),
          Science_Score: Number(formData.Science_Score),
          Language_Score: Number(formData.Language_Score),
        }),
      });

      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setResults(data["Top 5 Recommended Careers"] || []);
    } catch (err) {
      setError("Could not connect to the FastAPI backend. Make sure it's running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>💼 VIORA – Career Recommendation</h1>
      <p className="subtitle">
        Get intelligent career suggestions based on your skills, interests, and preferences.
      </p>

      <form onSubmit={handleSubmit} className="form-card">
        {/* SECTION 1: PERSONAL DETAILS */}
        <h3>👤 Personal Details</h3>
        <div className="row">
          <label>
            Age
            <input
              type="number"
              name="Age"
              value={formData.Age}
              onChange={handleChange}
              min="17"
              max="60"
            />
          </label>
        </div>

        <div className="row">
          <label>Gender</label>
          <div className="radio-group">
            {["Male", "Female", "Non-binary"].map((g) => (
              <label key={g}>
                <input
                  type="radio"
                  name="Gender"
                  value={g}
                  checked={formData.Gender === g}
                  onChange={handleChange}
                />
                {g}
              </label>
            ))}
          </div>
        </div>

        <div className="row">
          <label>Academic Stream</label>
          <div className="radio-group">
            {["Science", "Commerce", "Arts"].map((stream) => (
              <label key={stream}>
                <input
                  type="radio"
                  name="Stream"
                  value={stream}
                  checked={formData.Stream === stream}
                  onChange={handleChange}
                />
                {stream}
              </label>
            ))}
          </div>
        </div>

        <div className="row">
          <label>Work Style Preference</label>
          <div className="radio-group">
            {["Team", "Individual"].map((style) => (
              <label key={style}>
                <input
                  type="radio"
                  name="Preferred_Work_Style"
                  value={style}
                  checked={formData.Preferred_Work_Style === style}
                  onChange={handleChange}
                />
                {style}
              </label>
            ))}
          </div>
        </div>

        <div className="row">
          <label>
            Dream Career
            <input
              type="text"
              name="DreamCareer"
              value={formData.DreamCareer}
              onChange={handleChange}
            />
          </label>
        </div>

        {/* SECTION 2: SKILLS & INTERESTS */}
        <h3>🎯 Skills & Interests</h3>
        <div className="grid">
          {[
            "Math_Score",
            "Science_Score",
            "Language_Score",
            "Skill_Programming",
            "Skill_Design",
            "Skill_Communication",
            "Skill_ProblemSolving",
            "Interest_Technology",
            "Interest_Art",
            "Interest_Business",
            "Interest_Healthcare",
          ].map((field) => (
            <label key={field}>
              {field.replaceAll("_", " ")}
              <input
                type="number"
                step="0.1"
                name={field}
                value={formData[field]}
                onChange={handleChange}
                min="0"
                max="100"
              />
            </label>
          ))}
        </div>

        <h3>🧠 Personality Traits</h3>
        <div className="grid">
          {["Openness", "Conscientiousness", "Extroversion"].map((trait) => (
            <label key={trait}>
              {trait}
              <input
                type="number"
                step="0.01"
                name={trait}
                value={formData[trait]}
                onChange={handleChange}
                min="0"
                max="1"
              />
            </label>
          ))}
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Predicting..." : "Get Career Recommendations"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {results.length > 0 && (
        <div className="results">
          <h2>🔮 Top Career Matches</h2>
          {results.map((r, i) => (
            <div className="card" key={i}>
              <h3>
                {i + 1}. {r.career}
              </h3>
              <p>Match Probability: {(r.probability * 100).toFixed(2)}%</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;