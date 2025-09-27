import express from 'express';
import cors from 'cors';
// import internships from './internships.json' assert { type: 'json' };
const internships=[
    {
    "title": "Data Science Intern",
    "company": "XYZ Analytics",
    "location": "Remote",
    "skills_required": ["Python", "Pandas", "Machine Learning", "SQL"]
    },
    {
    "title": "Frontend Engineer Intern",
    "company": "Spark Labs",
    "location": "Bengaluru",
    "skills_required": ["React", "JavaScript", "HTML", "CSS"]
    },
    {
    "title": "Backend Developer Intern",
    "company": "ByteTree",
    "location": "Hyderabad",
    "skills_required": ["Node.js", "Express", "MongoDB", "JavaScript"]
    },
    {
    "title": "ML Research Intern",
    "company": "DeepThink",
    "location": "Remote",
    "skills_required": ["Python", "PyTorch", "Machine Learning", "Deep Learning"]
    },
    {
    "title": "Fullstack Intern",
    "company": "BuildRight",
    "location": "Pune",
    "skills_required": ["React", "Node.js", "SQL"]
    }
];
const app = express();
app.use(cors());
app.use(express.json()); // built-in JSON parsing

// health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// list all internships
app.get('/internships', (req, res) => res.json(internships));

// recommend endpoint
app.post('/recommend', (req, res) => {
  const skills = (req.body.skills || [])
    .map(s => String(s).trim().toLowerCase())
    .filter(Boolean);

  if (!skills.length) return res.status(400).json({ error: 'No skills provided' });

  const scored = internships.map(job => {
    const reqSkills = (job.skills_required || []).map(s => s.toLowerCase());
    const matches = reqSkills.filter(s => skills.includes(s)).length;
    const score = matches / Math.max(reqSkills.length, 1);
    return { job, matches, score };
  });

  scored.sort((a, b) => b.score - a.score || b.matches - a.matches);

  const top = scored.slice(0, 10).map(s => ({
    title: s.job.title,
    company: s.job.company,
    location: s.job.location || null,
    skills_required: s.job.skills_required,
    score: Number(s.score.toFixed(3)),
    matches: s.matches,
    why: `${s.matches} skill(s) matched out of ${s.job.skills_required.length}`
  }));

  res.json({ query_skills: skills, recommendations: top });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Backend running on port', PORT));
