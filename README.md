# CareerPilot AI

> Your AI-powered companion from application to offer.

A full-stack career platform: resume ATS analysis, job matching, mock interviews, weekly career roadmaps, an application tracker and an AI assistant. Powered by Google Gemini, with the API key kept on the backend.

## Features
Dashboard · Resume Analyzer (PDF/DOCX) · Job Matcher · Interview Prep (one question at a time, scored) · Career Roadmap (progress saved) · Application Tracker (add/edit/delete/filter/stats) · AI Career Assistant · downloadable reports.

User data (resume text, analyses, roadmap progress, applications, chat) is stored in your browser's **localStorage**. No database needed.

## Requirements
Node.js 18 or newer (check with `node -v`).

## Quick start
```bash
cd CareerPilot_AI
npm install          # installs root, backend and frontend dependencies
cp .env.example .env # Windows: copy .env.example .env
# edit .env and paste your Gemini key (see below)
npm run dev
```
Open **http://localhost:5173**. The API runs on port 5000.

## Get a Gemini API key
1. Go to https://aistudio.google.com/apikey and sign in with a Google account.
2. Click **Create API key** and copy it.
3. Put it in `.env`: `GEMINI_API_KEY=your_key_here`
4. Restart `npm run dev`. The sidebar should show **Gemini connected**.

Without a key the app runs in **Demo mode**: every result is clearly labelled as sample data, never presented as real AI output.

## Production-style run
```bash
npm run build && npm start   # serves the built frontend and API on http://localhost:5000
```

## Project structure
```
backend/   Express API (server.js, demo.js): validation, upload, Gemini calls
frontend/  React + Vite app (src/pages, src/ui.jsx, src/store.jsx)
.env.example  README.md  package.json
```

## API
`GET /api/health` · `POST /api/extract` (multipart file) · `POST /api/resume/analyze` · `/api/job/match` · `/api/interview/questions` · `/api/interview/evaluate` · `/api/roadmap` · `/api/chat`

## Security notes
API key only in backend env · 5 MB upload limit · only .pdf/.docx, verified by file signature · files processed in memory, never saved · input length validation · rate limiting (60 req/min) · CORS restricted to the dev origin.

## Troubleshooting
| Problem | Fix |
|---|---|
| "Cannot reach the backend" | Run `npm run dev` from the project root; check port 5000 is free. |
| Sidebar says "Demo mode" | `.env` missing or key not set; restart after editing. |
| "Gemini rejected the API key" | Regenerate the key and check for stray spaces/quotes. |
| "rate limit reached" | Free tier quota hit; wait a minute or use a different `GEMINI_MODEL`. |
| Model not found | Set `GEMINI_MODEL` in `.env` to a currently available model (see ai.google.dev/gemini-api/docs/models). |
| PDF has no readable text | It is probably a scanned image; paste the text instead. |
| Port in use | Change `PORT` in `.env` and the proxy target in `frontend/vite.config.js`. |
| Install errors | Use Node 18+, delete `node_modules` folders, run `npm install` again. |

The ATS score is an AI estimate, not the output of a real ATS product.
