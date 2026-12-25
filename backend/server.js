import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { createRequire } from 'module';
import mammoth from 'mammoth';
import { GoogleGenAI } from '@google/genai';
import { demo } from './demo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') }); // root .env
dotenv.config(); // optional backend/.env

// pdf-parse v1 is CommonJS; import its lib file directly to avoid its debug-mode side effect.
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

const PORT = process.env.PORT || 5000;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const KEY = process.env.GEMINI_API_KEY;
const live = Boolean(KEY) && KEY !== 'your_gemini_api_key_here';
const ai = live ? new GoogleGenAI({ apiKey: KEY }) : null; // key never leaves the server

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '200kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false }));

/* ---------- helpers ---------- */
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

/** Validate a required string field and clamp its length. */
function str(v, name, { min = 1, max = 12000 } = {}) {
  if (typeof v !== 'string' || v.trim().length < min) throw new HttpError(400, `"${name}" is required (min ${min} characters).`);
  return v.trim().slice(0, max);
}

/** Call Gemini and return parsed JSON. */
async function askJSON(system, prompt) {
  const res = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: { systemInstruction: system, responseMimeType: 'application/json', temperature: 0.4 }
  });
  try { return JSON.parse(res.text.replace(/```json|```/g, '').trim()); }
  catch { throw new HttpError(502, 'The AI returned an unreadable response. Please try again.'); }
}

/** Wrap a handler: returns demo data if no key, maps errors to friendly messages. */
const route = (demoKey, handler) => async (req, res) => {
  try {
    if (!live) return res.json({ demo: true, data: demo[demoKey] });
    res.json({ demo: false, data: await handler(req.body || {}) });
  } catch (e) {
    const status = e.status && e.status < 600 ? e.status : 500;
    const msg = e instanceof HttpError ? e.message
      : /API key|API_KEY|permission|403|401/i.test(String(e.message)) ? 'Gemini rejected the API key. Check GEMINI_API_KEY in .env.'
      : /429|quota|RESOURCE_EXHAUSTED/i.test(String(e.message)) ? 'Gemini rate limit reached. Wait a moment and retry.'
      : 'AI request failed. Please try again.';
    if (!(e instanceof HttpError)) console.error('[AI error]', e.message);
    res.status(status).json({ error: msg });
  }
};

const SYS = 'You are CareerPilot AI, an expert career coach and ATS specialist. Respond ONLY with valid JSON matching the requested shape. Be specific, honest and concise.';

/* ---------- file upload ---------- */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => /\.(pdf|docx)$/i.test(file.originalname) ? cb(null, true) : cb(new HttpError(400, 'Only PDF and DOCX files are supported.'))
});

app.post('/api/extract', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) throw new HttpError(400, 'No file uploaded.');
    const buf = req.file.buffer;
    const isPdf = /\.pdf$/i.test(req.file.originalname);
    // Check magic bytes so a renamed file cannot slip through: PDF = "%PDF", DOCX = zip "PK"
    if (isPdf ? buf.subarray(0, 4).toString() !== '%PDF' : buf.subarray(0, 2).toString() !== 'PK') throw new HttpError(400, 'File content does not match its extension.');
    const text = isPdf ? (await pdfParse(buf)).text : (await mammoth.extractRawText({ buffer: buf })).value;
    const clean = text.replace(/\s+\n/g, '\n').trim();
    if (clean.length < 50) throw new HttpError(422, 'Could not read text from this file. It may be a scanned image; paste the text instead.');
    res.json({ text: clean.slice(0, 20000), name: req.file.originalname });
  } catch (e) {
    res.status(e.status || 500).json({ error: e instanceof HttpError ? e.message : 'Failed to read the document.' });
  }
});

/* ---------- AI routes ---------- */
app.post('/api/resume/analyze', route('resume', async (b) => askJSON(SYS,
`Analyze this resume. Return JSON: {"atsScore":number 0-100 (estimated),"summary":string,"technicalSkills":string[],"softSkills":string[],"missingSkills":string[],"weakDescriptions":[{"original":string,"issue":string}],"improvements":string[],"improvedBullets":[{"original":string,"improved":string}]}
RESUME:\n${str(b.resumeText, 'resumeText', { min: 50, max: 15000 })}`)));

app.post('/api/job/match', route('match', async (b) => askJSON(SYS,
`Compare the resume to the job description. Return JSON: {"score":number 0-100,"matchingSkills":string[],"missingSkills":string[],"experienceGaps":string[],"recommendations":string[],"strategy":string[] (ordered application strategy steps)}
RESUME:\n${str(b.resumeText, 'resumeText', { min: 50, max: 12000 })}
JOB DESCRIPTION:\n${str(b.jobDescription, 'jobDescription', { min: 30, max: 8000 })}`)));

app.post('/api/interview/questions', route('questions', async (b) => askJSON(SYS,
`Generate 8 interview questions (5 technical, 3 HR/behavioural) for a "${str(b.role, 'role', { max: 100 })}" at "${str(b.level, 'level', { max: 40 })}" level. Return JSON: {"questions":[{"type":"Technical"|"HR","question":string}]}`)));

app.post('/api/interview/evaluate', route('evaluation', async (b) => askJSON(SYS,
`Evaluate this interview answer for a ${str(b.role, 'role', { max: 100 })} (${str(b.level, 'level', { max: 40 })}).
QUESTION: ${str(b.question, 'question', { max: 600 })}
ANSWER: ${str(b.answer, 'answer', { max: 4000 })}
Return JSON: {"score":number 0-10,"feedback":string,"strengths":string[],"improvements":string[]}`)));

app.post('/api/roadmap', route('roadmap', async (b) => askJSON(SYS,
`Create a weekly learning roadmap (4 to 12 weeks) for target role "${str(b.role, 'role', { max: 100 })}", level "${str(b.level, 'level', { max: 40 })}", current skills: ${str(b.skills, 'skills', { max: 1000 })}. Return JSON: {"title":string,"weeks":[{"week":number,"title":string,"objectives":string[],"skills":string[],"project":string}]}`)));

app.post('/api/chat', route('chat', async (b) => {
  if (!Array.isArray(b.messages) || !b.messages.length) throw new HttpError(400, '"messages" is required.');
  const contents = b.messages.slice(-12).map((m) => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: str(m.text, 'message', { max: 3000 }) }]
  }));
  const res = await ai.models.generateContent({
    model: MODEL, contents,
    config: { systemInstruction: 'You are CareerPilot AI, a friendly career assistant for students, freshers and job seekers. Give practical, concise advice on resumes, interviews, skills, applications and career planning. Use short paragraphs or bullet points.' }
  });
  return res.text;
}));

app.get('/api/health', (_req, res) => res.json({ ok: true, aiConfigured: live, model: MODEL }));

// Serve the built frontend in production (npm run build && npm start)
const dist = path.resolve(__dirname, '../frontend/dist');
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (_req, res, next) => res.sendFile(path.join(dist, 'index.html'), (err) => err && next()));

// Central error handler (multer errors, etc.)
app.use((err, _req, res, _next) => {
  const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (max 5 MB).' : err.message || 'Server error';
  res.status(err.status || 400).json({ error: msg });
});

app.listen(PORT, () => console.log(`CareerPilot API on http://localhost:${PORT}  |  AI: ${live ? 'Gemini (' + MODEL + ')' : 'DEMO MODE (no key)'}`));
