import { useState } from 'react';
import { Wand2, Download, FileText } from 'lucide-react';
import { post } from '../api.js';
import { useApp } from '../store.jsx';
import { Card, Ring, Tags, List, Loading, Empty, ErrorBox, DemoBanner, download } from '../ui.jsx';
import ResumeInput from '../ResumeInput.jsx';

export function reportText(a, name) {
  const L = (t, arr) => `\n${t}\n${(arr || []).map((x) => '- ' + x).join('\n')}\n`;
  return `CAREERPILOT AI - RESUME ANALYSIS REPORT\nFile: ${name || 'pasted text'}\nGenerated: ${new Date().toLocaleString()}\n\nATS SCORE (estimated): ${a.atsScore}/100\n\nSUMMARY\n${a.summary}\n` +
    L('TECHNICAL SKILLS', a.technicalSkills) + L('SOFT SKILLS', a.softSkills) + L('MISSING SKILLS', a.missingSkills) +
    L('WEAK DESCRIPTIONS', (a.weakDescriptions || []).map((w) => `"${w.original}" -> ${w.issue}`)) + L('IMPROVEMENTS', a.improvements) +
    L('IMPROVED BULLETS', (a.improvedBullets || []).map((b) => `"${b.original}" => "${b.improved}"`)) +
    '\nNote: the ATS score is an AI estimate, not the result of a real ATS system.\n';
}

export default function Resume() {
  const { resume, analysis, setAnalysis, log } = useApp();
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [demo, setDemo] = useState(false);

  async function run() {
    setErr('');
    if (resume.text.trim().length < 50) return setErr('Add at least 50 characters of resume text (upload a file or paste it).');
    setBusy(true);
    try { const r = await post('/resume/analyze', { resumeText: resume.text }); setAnalysis(r.data); setDemo(r.demo); log(`Analyzed resume: ATS ${r.data.atsScore}/100${r.demo ? ' (demo)' : ''}`); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  const a = analysis;
  return (
    <div className="stack">
      <Card title="Your resume" icon={FileText}>
        <ResumeInput />
        <ErrorBox msg={err} />
        <button className="btn" onClick={run} disabled={busy}><Wand2 size={16} />{busy ? 'Analyzing…' : 'Analyze resume'}</button>
      </Card>
      {busy && <Loading text="Analyzing your resume with AI…" />}
      <DemoBanner show={demo && a} />
      {!a && !busy && <Empty icon={FileText} title="No analysis yet" text="Upload your resume and run the analyzer to see your ATS score, gaps and rewritten bullet points." />}
      {a && !busy && (
        <>
          <div className="grid-2">
            <Card title="ATS compatibility (estimate)" action={<button className="btn sm" onClick={() => download('CareerPilot_Resume_Report.txt', reportText(a, resume.name))}><Download size={14} />Download report</button>}>
              <div className="row"><Ring value={a.atsScore} size={130} label="/100" /><p>{a.summary}</p></div>
            </Card>
            <Card title="Suggested improvements"><List items={a.improvements} /></Card>
          </div>
          <div className="grid-2">
            <Card title="Technical skills"><Tags items={a.technicalSkills} /></Card>
            <Card title="Soft skills"><Tags items={a.softSkills} tone="violet" /></Card>
          </div>
          <div className="grid-2">
            <Card title="Missing skills"><Tags items={a.missingSkills} tone="red" /></Card>
            <Card title="Weak descriptions">{(a.weakDescriptions || []).map((w, i) => <div key={i} className="pair"><s>{w.original}</s><span>{w.issue}</span></div>)}</Card>
          </div>
          <Card title="Improved bullet points">{(a.improvedBullets || []).map((b, i) => <div key={i} className="pair"><s>{b.original}</s><b>{b.improved}</b></div>)}</Card>
        </>
      )}
    </div>
  );
}
