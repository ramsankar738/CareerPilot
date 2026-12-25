import { useEffect, useState } from 'react';
import { LayoutDashboard, FileText, Target, MessagesSquare, Map, Briefcase, Bot, Menu, X, Rocket, Trash2 } from 'lucide-react';
import { AppProvider, useApp } from './store.jsx';
import { health } from './api.js';
import Dashboard from './pages/Dashboard.jsx';
import Resume from './pages/Resume.jsx';
import Matcher from './pages/Matcher.jsx';
import Interview from './pages/Interview.jsx';
import Roadmap from './pages/Roadmap.jsx';
import Tracker from './pages/Tracker.jsx';
import Assistant from './pages/Assistant.jsx';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, C: Dashboard },
  { id: 'resume', label: 'Resume Analyzer', icon: FileText, C: Resume },
  { id: 'matcher', label: 'Job Matcher', icon: Target, C: Matcher },
  { id: 'interview', label: 'Interview Prep', icon: MessagesSquare, C: Interview },
  { id: 'roadmap', label: 'Career Roadmap', icon: Map, C: Roadmap },
  { id: 'tracker', label: 'Application Tracker', icon: Briefcase, C: Tracker },
  { id: 'assistant', label: 'AI Assistant', icon: Bot, C: Assistant }
];

function Shell() {
  const [page, setPage] = useState(() => location.hash.slice(1) || 'dashboard');
  const [open, setOpen] = useState(false);
  const [ai, setAi] = useState(null);
  const { reset } = useApp();
  useEffect(() => { health().then((h) => setAi(h.aiConfigured)).catch(() => setAi(null)); }, []);
  useEffect(() => { location.hash = page; window.scrollTo(0, 0); }, [page]);
  const go = (id) => { setPage(id); setOpen(false); };
  const cur = NAV.find((n) => n.id === page) || NAV[0];
  const C = cur.C;

  return (
    <div className="shell">
      <aside className={`side ${open ? 'open' : ''}`}>
        <div className="brand"><span className="logo"><Rocket size={18} /></span><div><b>CareerPilot AI</b><small>Application to offer</small></div></div>
        <nav>{NAV.map(({ id, label, icon: I }) => (
          <button key={id} className={`nav ${cur.id === id ? 'on' : ''}`} onClick={() => go(id)}><I size={18} />{label}</button>
        ))}</nav>
        <div className="side-f">
          <div className={`status ${ai ? 'live' : ''}`}><i />{ai === null ? 'Backend offline' : ai ? 'Gemini connected' : 'Demo mode (no API key)'}</div>
          <button className="btn ghost sm" onClick={() => confirm('Delete all saved data in this browser?') && reset()}><Trash2 size={14} />Clear saved data</button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <main>
        <div className="topbar">
          <button className="icon-btn menu" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
          <h1>{cur.label}</h1>
        </div>
        <div className="page"><C go={go} /></div>
      </main>
    </div>
  );
}

export default function App() { return <AppProvider><Shell /></AppProvider>; }
