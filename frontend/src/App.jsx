import React, { useState } from 'react';

export default function App() {
  const [skillsText, setSkillsText] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

  const submit = async (e) => {
    e && e.preventDefault();
    const skills = skillsText.split(',').map(s => s.trim()).filter(Boolean);
    if (!skills.length) return alert('Enter at least one skill (comma-separated)');
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setResults(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ return must be inside the component
  return (
    <div style={{ maxWidth: 900, margin: '40px auto', fontFamily: 'Inter, Arial' }}>
      <h1>Internship Recommender (MVP)</h1>
      <form onSubmit={submit} style={{ marginBottom: 20 }}>
        <label>Enter your skills (comma-separated):</label>
        <br />
        <input
          value={skillsText}
          onChange={e => setSkillsText(e.target.value)}
          placeholder="e.g. Python, React, SQL"
          style={{ width: '100%', padding: '8px 12px', marginTop: 8 }}
        />
        <div style={{ marginTop: 12 }}>
          <button type="submit" disabled={loading} style={{ padding: '8px 16px' }}>
            {loading ? 'Finding...' : 'Find Internships'}
          </button>
        </div>
      </form>

      {results && (
        <div>
          <h2>Top recommendations</h2>
          {results.recommendations.length === 0 && <p>No matches found.</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 12 }}>
            {results.recommendations.map((r, i) => (
              <div key={i} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
                <h3 style={{ margin: '4px 0' }}>{r.title}</h3>
                <div style={{ fontSize: 13, color: '#555' }}>
                  {r.company} {r.location ? `• ${r.location}` : ''}
                </div>
                <p style={{ marginTop: 8 }}>{r.why}</p>
                <div style={{ fontSize: 13 }}>
                  <strong>Required:</strong> {r.skills_required.join(', ')}
                </div>
                <div style={{ marginTop: 8 }}>
                  <strong>Score:</strong> {r.score}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: 24, color: '#666', fontSize: 13 }}>
        <p>Tip: try entering skills like <em>Python, React, Node.js</em></p>
      </div>
    </div>
  );
}
