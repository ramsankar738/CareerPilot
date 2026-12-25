import { useEffect, useRef, useState } from 'react';
import { Send, Bot, User, Trash2 } from 'lucide-react';
import { post } from '../api.js';
import { useApp } from '../store.jsx';
import { Loading, ErrorBox } from '../ui.jsx';

const IDEAS = ['How can I improve my resume as a fresher?', 'Give me tips for a behavioural interview.', 'Which skills should I learn for data analytics?', 'How do I follow up after applying?'];

export default function Assistant() {
  const { chat, setChat, log } = useApp();
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const end = useRef();
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [chat, busy]);

  async function send(text) {
    const t = (text ?? msg).trim(); setErr('');
    if (!t) return setErr('Type a message first.');
    const next = [...chat, { role: 'user', text: t }]; setChat(next); setMsg(''); setBusy(true);
    try { const r = await post('/chat', { messages: next }); setChat([...next, { role: 'model', text: r.data, demo: r.demo }]); if (next.length === 1) log('Started a chat with the AI assistant'); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  return (
    <div className="chat card">
      <div className="msgs">
        {!chat.length && <div className="empty"><div className="empty-i"><Bot size={26} /></div><h4>Ask me anything about your career</h4><p>Resumes, interviews, skills, applications, fresher planning.</p>
          <div className="ideas">{IDEAS.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div></div>}
        {chat.map((m, i) => (
          <div key={i} className={`m ${m.role}`}><span className="av">{m.role === 'user' ? <User size={15} /> : <Bot size={15} />}</span>
            <div className="bub">{m.demo && <em className="demo-tag">Demo reply, not real AI</em>}{m.text}</div></div>))}
        {busy && <Loading text="Thinking…" />}
        <div ref={end} />
      </div>
      <ErrorBox msg={err} />
      <div className="composer">
        <input value={msg} maxLength={3000} placeholder="Ask a career question…" onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !busy && send()} aria-label="Message" />
        <button className="btn" onClick={() => send()} disabled={busy}><Send size={16} />Send</button>
        {chat.length > 0 && <button className="icon-btn" aria-label="Clear chat" onClick={() => setChat([])}><Trash2 size={17} /></button>}
      </div>
    </div>
  );
}
