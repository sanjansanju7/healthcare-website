// Smart Health Suite - Backend (Express)
// Serves static frontend from ../frontend and exposes APIs to match frontend outputs.

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Prediction API (mirrors frontend rule-based scoring)
app.post('/api/predict', (req, res) => {
  const {
    age = 0, bmi = 0, sbp = 0, dbp = 0, glucose = 0, chol = 0,
    smoker = 'no', activity = 'medium', family = 'none'
  } = req.body || {};

  let risk = 0;
  risk += age >= 60 ? 2 : age >= 45 ? 1 : 0;
  risk += bmi >= 30 ? 2 : bmi >= 25 ? 1 : 0;
  risk += sbp >= 140 || dbp >= 90 ? 2 : (sbp >= 130 || dbp >= 85) ? 1 : 0;
  risk += glucose >= 126 ? 2 : glucose >= 110 ? 1 : 0;
  risk += chol >= 240 ? 2 : chol >= 200 ? 1 : 0;
  risk += smoker === 'yes' ? 2 : 0;
  risk += activity === 'low' ? 1 : 0;
  risk += family === 'multiple' ? 2 : (family !== 'none' ? 1 : 0);

  const level = risk >= 7 ? 'high' : risk >= 4 ? 'mid' : 'low';
  const label = level === 'high' ? 'High' : level === 'mid' ? 'Moderate' : 'Low';

  const suggestions = [
    'Maintain healthy body weight via diet and activity',
    'Check BP and glucose regularly',
    'Avoid smoking and alcohol',
    'Consult a physician for personalized advice'
  ];

  res.json({ level, label, suggestions, score: risk });
});

// Chat API (rule-based intents matching frontend)
app.post('/api/chat', (req, res) => {
  const q = String((req.body && req.body.message) || '').trim();
  const intents = [
    { test: /burn|scald|fire|hot|boil/i, reply: 'First-aid for burns: Cool under running water for 20 minutes. Do not apply ice or toothpaste. Cover with clean cloth. Seek care if severe.' },
    { test: /cut|bleed|injur|wound/i, reply: 'For cuts: Apply pressure to stop bleeding. Clean with water. Cover with sterile bandage. See a doctor if deep or dirty wound.' },
    { test: /fever|temperature|flu/i, reply: 'For fever: Rest, hydrate, light clothing. Paracetamol per label instructions. Seek care if >48h, very high fever, or severe symptoms.' },
    { test: /chest pain|heart attack|severe pain/i, reply: 'Severe chest pain can be an emergency. Call local emergency services immediately.' },
    { test: /paracetamol|ibuprofen|dose|dosage/i, reply: 'Medication guidance: Always follow packaging or doctor instructions. Avoid ibuprofen in certain conditions; consult a clinician if unsure.' },
    { test: /doctor|hospital|contact|clinic/i, reply: 'Connecting to doctors: For demo, please contact your nearest clinic or use telemedicine services like government health helplines.' }
  ];
  const intent = intents.find(i => i.test.test(q));
  const reply = intent ? intent.reply : 'I can help with first-aid tips, basic medication guidance, and how to contact doctors. Ask about burns, cuts, fever, or connecting to a clinic.';
  res.json({ reply });
});

// Smart Band sample API
app.get('/api/band/sample', (req, res) => {
  const randRange = (min, max) => Math.round(min + Math.random() * (max - min));
  const hr = randRange(58, 110);
  const spo2 = randRange(90, 99);
  const sbp = randRange(105, 150);
  const dbp = randRange(65, 98);
  const glu = randRange(85, 180);

  const alerts = {
    hr: hr < 60 ? 'Low HR' : hr > 100 ? 'High HR' : 'OK',
    spo2: spo2 < 94 ? 'Low SpO₂' : 'OK',
    bp: (sbp >= 140 || dbp >= 90) ? 'High BP' : 'OK',
    glu: glu >= 140 ? 'High Glucose' : 'OK'
  };

  res.json({ ts: new Date().toISOString(), hr, spo2, sbp, dbp, glu, alerts });
});

// Serve static frontend
const frontendDir = path.join(__dirname, '..', 'frontend');
app.use('/', express.static(frontendDir));

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

const server = app.listen(PORT, () => {
  const addr = server.address();
  const actualPort = typeof addr === 'string' ? addr : addr.port;
  console.log(`Smart Health Suite backend running on http://localhost:${actualPort}`);
});
