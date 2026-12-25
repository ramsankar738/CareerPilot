import { useRef, useState } from 'react';
import { UploadCloud, FileCheck2 } from 'lucide-react';
import { extractFile } from './api.js';
import { useApp } from './store.jsx';
import { Loading, ErrorBox } from './ui.jsx';

/** Upload (PDF/DOCX) or paste resume text. Shared by Resume Analyzer and Job Matcher. */
export default function ResumeInput() {
  const { resume, setResume, log } = useApp();
  const ref = useRef(); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [drag, setDrag] = useState(false);

  async function handle(file) {
    setErr('');
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) return setErr('Please upload a PDF or DOCX file.');
    if (file.size > 5 * 1024 * 1024) return setErr('File is too large. Maximum size is 5 MB.');
    setBusy(true);
    try { const r = await extractFile(file); setResume({ text: r.text, name: r.name }); log(`Uploaded resume ${r.name}`); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  return (
    <div>
      <div className={`drop ${drag ? 'drag' : ''}`} onClick={() => ref.current.click()} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && ref.current.click()}>
        {resume.name ? <FileCheck2 size={26} /> : <UploadCloud size={26} />}
        <b>{resume.name || 'Drop your resume here or click to browse'}</b>
        <small>PDF or DOCX, up to 5 MB</small>
        <input ref={ref} type="file" hidden accept=".pdf,.docx" onChange={(e) => { handle(e.target.files[0]); e.target.value = ''; }} />
      </div>
      {busy && <Loading text="Extracting text…" />}
      <ErrorBox msg={err} />
      <label className="lbl">Resume text (edit or paste if you have no file)</label>
      <textarea rows={7} value={resume.text} placeholder="Paste your resume text here…" onChange={(e) => setResume({ ...resume, text: e.target.value })} />
    </div>
  );
}
