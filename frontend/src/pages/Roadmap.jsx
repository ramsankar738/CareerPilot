import { useState } from 'react';
import { Map, Sparkles, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { post } from '../api.js';
import { useApp } from '../store.jsx';
import { Card, Bar, Tags, List, Loading, Empty, ErrorBox, DemoBanner } from '../ui.jsx';

const LEVELS = ['Complete beginner', 'Student / Fresher', 'Junior', 'Mid-level'];

export default function Roadmap() {
  const { roadmap, setRoadmap, log } = useApp();
  const [role, setRole] = useState(''); const [skills, setSkills] = useState(''); const [level, setLevel] = useState(LEVELS[1]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [demo, setDemo] = useState(false);

  async function run() {
    setErr('');
    if (role.trim().length < 2) return setErr('Enter your target job role.');
    if (skills.trim().length < 2) return setErr('List your current skills (or type "none").');
    setBusy(true);
    try { const r = await post('/roadmap', { role, skills, level }); setRoadmap({ ...r.data, role, level, done: {} }); setDemo(r.demo); log(`Generated roadmap for ${role}${r.demo ? ' (demo)' : ''}`); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  const toggle = (w) => setRoadmap({ ...roadmap, done: { ...roadmap.done, [w]: !roadmap.done?.[w] } });
  const done = roadmap ? roadmap.weeks.filter((w) => roadmap.done?.[w.week]).length : 0;
  const pct = roadmap ? Math.round((done / roadmap.weeks.length) * 100) : 0;

  return (
    <div className="stack">
      <Card title="Generate your roadmap" icon={Map}>
        <div className="grid-3">
          <div><label className="lbl">Target role</label><input value={role} maxLength={100} placeholder="e.g. Full-stack Developer" onChange={(e) => setRole(e.target.value)} /></div>
          <div><label className="lbl">Experience level</label><select value={level} onChange={(e) => setLevel(e.target.value)}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></div>
          <div><label className="lbl">Current skills</label><input value={skills} maxLength={500} placeholder="HTML, Python, SQL…" onChange={(e) => setSkills(e.target.value)} /></div>
        </div>
        <ErrorBox msg={err} />
        <button className="btn" onClick={run} disabled={busy}><Sparkles size={16} />{busy ? 'Generating…' : 'Generate roadmap'}</button>
      </Card>
      {busy && <Loading text="Building your learning plan…" />}
      <DemoBanner show={demo && roadmap} />
      {!roadmap && !busy && <Empty icon={Map} title="No roadmap yet" text="Tell us your target role and current skills to get a week-by-week learning plan with projects." />}
      {roadmap && !busy && (
        <>
          <Card title={roadmap.title} action={<button className="btn ghost sm" onClick={() => confirm('Delete this roadmap?') && setRoadmap(null)}><Trash2 size={14} />Delete</button>}>
            <p className="muted">Target: {roadmap.role} · {done} of {roadmap.weeks.length} weeks completed ({pct}%)</p><Bar value={pct} />
          </Card>
          {roadmap.weeks.map((w) => {
            const ok = !!roadmap.done?.[w.week];
            return (
              <Card key={w.week} className={ok ? 'done' : ''} title={`Week ${w.week}: ${w.title}`} action={<button className={`btn sm ${ok ? '' : 'ghost'}`} onClick={() => toggle(w.week)}>{ok ? <CheckCircle2 size={14} /> : <Circle size={14} />}{ok ? 'Completed' : 'Mark complete'}</button>}>
                <div className="grid-3">
                  <div><b>Learning objectives</b><List items={w.objectives} /></div>
                  <div><b>Skills to learn</b><Tags items={w.skills} /></div>
                  <div><b>Practical project</b><p>{w.project}</p></div>
                </div>
              </Card>
            );
          })}
        </>
      )}
    </div>
  );
}
