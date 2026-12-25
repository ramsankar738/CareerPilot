import { useState } from 'react';
import { MessagesSquare, Play, Send, RotateCcw, Download } from 'lucide-react';
import { post } from '../api.js';
import { useApp } from '../store.jsx';
import { Card, Ring, Bar, Tags, List, Loading, Empty, ErrorBox, DemoBanner, download } from '../ui.jsx';

const LEVELS = ['Intern / Fresher', 'Junior (0-2 yrs)', 'Mid-level (2-5 yrs)', 'Senior (5+ yrs)'];

export default function Interview() {
  const { interviews, setInterviews, log } = useApp();
  const [role, setRole] = useState(''); const [level, setLevel] = useState(LEVELS[0]);
  const [qs, setQs] = useState([]); const [i, setI] = useState(0); const [ans, setAns] = useState('');
  const [evals, setEvals] = useState([]); const [cur, setCur] = useState(null);
  const [busy, setBusy] = useState(''); const [err, setErr] = useState(''); const [demo, setDemo] = useState(false); const [finished, setFinished] = useState(false);

  async function start() {
    setErr('');
    if (role.trim().length < 2) return setErr('Enter a job role, e.g. "Frontend Developer".');
    setBusy('Generating questions…');
    try { const r = await post('/interview/questions', { role, level }); setQs(r.data.questions); setDemo(r.demo); setI(0); setEvals([]); setCur(null); setAns(''); setFinished(false); }
    catch (e) { setErr(e.message); } finally { setBusy(''); }
  }
  async function submit() {
    setErr('');
    if (ans.trim().length < 10) return setErr('Write a more complete answer (at least 10 characters).');
    setBusy('Evaluating your answer…');
    try { const r = await post('/interview/evaluate', { role, level, question: qs[i].question, answer: ans }); setCur(r.data); setEvals((e) => [...e, { q: qs[i], a: ans, ...r.data }]); }
    catch (e) { setErr(e.message); } finally { setBusy(''); }
  }
  function next() {
    if (i + 1 < qs.length) { setI(i + 1); setAns(''); setCur(null); return; }
    const all = evals; const score = Math.round((all.reduce((s, e) => s + e.score, 0) / all.length) * 10);
    setInterviews([{ id: Date.now(), date: new Date().toISOString(), role, level, score: Math.round(score / 10) }, ...interviews].slice(0, 20));
    log(`Finished ${role} interview: ${score}/100${demo ? ' (demo)' : ''}`); setFinished(true);
  }
  const reset = () => { setQs([]); setEvals([]); setCur(null); setFinished(false); setAns(''); setI(0); };
  const final = evals.length ? Math.round((evals.reduce((s, e) => s + e.score, 0) / evals.length) * 10) : 0;
  const report = () => `CAREERPILOT AI - INTERVIEW REPORT\nRole: ${role} (${level})\nFinal score: ${final}/100\n\n` + evals.map((e, n) => `Q${n + 1} [${e.q.type}] ${e.q.question}\nYour answer: ${e.a}\nScore: ${e.score}/10\nFeedback: ${e.feedback}\nImprove: ${e.improvements.join('; ')}\n`).join('\n');

  if (!qs.length) return (
    <div className="stack">
      <Card title="Set up your practice interview" icon={MessagesSquare}>
        <div className="grid-2">
          <div><label className="lbl">Job role</label><input value={role} maxLength={100} placeholder="e.g. Data Analyst" onChange={(e) => setRole(e.target.value)} /></div>
          <div><label className="lbl">Experience level</label><select value={level} onChange={(e) => setLevel(e.target.value)}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></div>
        </div>
        <ErrorBox msg={err} />
        <button className="btn" onClick={start} disabled={!!busy}><Play size={16} />{busy || 'Start interview'}</button>
      </Card>
      {busy && <Loading text={busy} />}
      {interviews.length ? <Card title="Past sessions">{interviews.map((s) => <div key={s.id} className="srow"><span>{s.role} <small>({s.level})</small></span><b>{s.score}/10</b></div>)}</Card>
        : <Empty icon={MessagesSquare} title="No sessions yet" text="Pick a role and level to get technical and HR questions, one at a time, with AI feedback." />}
    </div>
  );

  if (finished) return (
    <div className="stack">
      <DemoBanner show={demo} />
      <Card title="Final performance" action={<button className="btn sm" onClick={() => download('CareerPilot_Interview_Report.txt', report())}><Download size={14} />Download</button>}>
        <div className="row"><Ring value={final} size={130} label="/100" /><p>{final >= 75 ? 'Strong performance. Keep sharpening your examples.' : final >= 50 ? 'Decent base. Focus on structure and measurable results.' : 'Keep practising. Use the STAR method and add concrete examples.'}</p></div>
      </Card>
      {evals.map((e, n) => <Card key={n} title={`Q${n + 1}: ${e.q.type}`}><p><b>{e.q.question}</b></p><p className="muted">{e.a}</p><p>{e.feedback} <b>({e.score}/10)</b></p></Card>)}
      <button className="btn" onClick={reset}><RotateCcw size={16} />New interview</button>
    </div>
  );

  return (
    <div className="stack">
      <DemoBanner show={demo} />
      <Card title={`Question ${i + 1} of ${qs.length}`} action={<Tags items={[qs[i].type]} tone={qs[i].type === 'HR' ? 'violet' : 'blue'} />}>
        <Bar value={(i / qs.length) * 100} />
        <h2 className="q-text">{qs[i].question}</h2>
        <textarea rows={7} value={ans} disabled={!!cur || !!busy} placeholder="Type your answer…" onChange={(e) => setAns(e.target.value)} />
        <ErrorBox msg={err} />
        {busy && <Loading text={busy} />}
        {!cur && <button className="btn" onClick={submit} disabled={!!busy}><Send size={16} />Submit answer</button>}
      </Card>
      {cur && (
        <Card title={`Feedback: ${cur.score}/10`}>
          <p>{cur.feedback}</p>
          <div className="grid-2"><div><b>Strengths</b><List items={cur.strengths} /></div><div><b>Improve</b><List items={cur.improvements} /></div></div>
          <button className="btn" onClick={next}>{i + 1 < qs.length ? 'Next question' : 'See final score'}</button>
        </Card>
      )}
      <button className="btn ghost sm" onClick={reset}><RotateCcw size={14} />End session</button>
    </div>
  );
}
