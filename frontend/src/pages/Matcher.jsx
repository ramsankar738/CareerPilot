import { useState } from 'react';
import { Target, Download } from 'lucide-react';
import { post } from '../api.js';
import { useApp } from '../store.jsx';
import { Card, Ring, Tags, List, Loading, Empty, ErrorBox, DemoBanner, download } from '../ui.jsx';
import ResumeInput from '../ResumeInput.jsx';

export default function Matcher() {
  const { resume, match, setMatch, log } = useApp();
  const [jd, setJd] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [demo, setDemo] = useState(false);

  async function run() {
    setErr('');
    if (resume.text.trim().length < 50) return setErr('Add your resume first (upload a file or paste text).');
    if (jd.trim().length < 30) return setErr('Paste a job description (at least 30 characters).');
    setBusy(true);
    try { const r = await post('/job/match', { resumeText: resume.text, jobDescription: jd }); setMatch(r.data); setDemo(r.demo); log(`Job match score ${r.data.score}/100${r.demo ? ' (demo)' : ''}`); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  const report = (m) => `CAREERPILOT AI - JOB MATCH REPORT\nScore: ${m.score}/100\n\nMATCHING SKILLS\n${m.matchingSkills.join(', ')}\n\nMISSING SKILLS\n${m.missingSkills.join(', ')}\n\nEXPERIENCE GAPS\n${m.experienceGaps.map((x) => '- ' + x).join('\n')}\n\nRECOMMENDATIONS\n${m.recommendations.map((x) => '- ' + x).join('\n')}\n\nAPPLICATION STRATEGY\n${m.strategy.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n`;

  return (
    <div className="stack">
      <div className="grid-2">
        <Card title="Your resume"><ResumeInput /></Card>
        <Card title="Job description" icon={Target}>
          <textarea rows={13} value={jd} placeholder="Paste the full job description here…" onChange={(e) => setJd(e.target.value)} />
          <ErrorBox msg={err} />
          <button className="btn" onClick={run} disabled={busy}><Target size={16} />{busy ? 'Matching…' : 'Check compatibility'}</button>
        </Card>
      </div>
      {busy && <Loading text="Comparing your resume with the job…" />}
      <DemoBanner show={demo && match} />
      {!match && !busy && <Empty icon={Target} title="No match yet" text="Add your resume and a job description to see your compatibility score and a tailored application strategy." />}
      {match && !busy && (
        <>
          <Card title="Compatibility" action={<button className="btn sm" onClick={() => download('CareerPilot_Job_Match.txt', report(match))}><Download size={14} />Download</button>}>
            <div className="row"><Ring value={match.score} size={130} label="/100" /><div className="grow"><b>Matching skills</b><Tags items={match.matchingSkills} tone="green" /><b>Missing skills</b><Tags items={match.missingSkills} tone="red" /></div></div>
          </Card>
          <div className="grid-2">
            <Card title="Experience gaps"><List items={match.experienceGaps} /></Card>
            <Card title="Recommendations"><List items={match.recommendations} /></Card>
          </div>
          <Card title="Application strategy"><ol className="steps">{match.strategy.map((s, i) => <li key={i}>{s}</li>)}</ol></Card>
        </>
      )}
    </div>
  );
}
