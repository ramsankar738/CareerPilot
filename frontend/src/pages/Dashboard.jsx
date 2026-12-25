import { FileText, Target, MessagesSquare, Map, Briefcase, Bot, Sparkles, Clock } from 'lucide-react';
import { useApp } from '../store.jsx';
import { Card, Ring, Bar, Empty, fmt } from '../ui.jsx';

export default function Dashboard({ go }) {
  const { user, setUser, analysis, match, interviews, roadmap, apps, activities } = useApp();
  const ats = analysis?.atsScore ?? null, jm = match?.score ?? null;
  const iv = interviews.length ? Math.round((interviews.reduce((a, b) => a + b.score, 0) / interviews.length)) : null;
  const done = roadmap ? roadmap.weeks.filter((w) => roadmap.done?.[w.week]).length : 0;
  const rp = roadmap ? Math.round((done / roadmap.weeks.length) * 100) : null;
  const parts = [ats, jm, iv, rp].filter((v) => v != null);
  const ready = parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length) : 0;
  const tips = analysis?.improvements?.slice(0, 3) || ['Upload your resume to get a personalised ATS score.', 'Paste a job description to see how well you match.', 'Practise 8 interview questions to build confidence.'];
  const quick = [['resume', FileText, 'Analyze resume', 'Get your ATS score'], ['matcher', Target, 'Match a job', 'Score resume vs role'], ['interview', MessagesSquare, 'Practice interview', 'Answer and get feedback'], ['roadmap', Map, 'Build roadmap', 'Weekly learning plan'], ['tracker', Briefcase, 'Track applications', `${apps.length} saved`], ['assistant', Bot, 'Ask the assistant', 'Career advice, 24/7']];

  return (
    <div className="stack">
      <div className="hero">
        <div>
          <h2>Welcome back{user.name ? `, ${user.name}` : ''}</h2>
          <p>Your AI-powered companion from application to offer.</p>
          <input className="name-in" placeholder="Your name (saved in this browser)" value={user.name} maxLength={40} onChange={(e) => setUser({ name: e.target.value })} aria-label="Your name" />
        </div>
        <div className="hero-r"><Ring value={ready} size={138} label="readiness" /><small>Career readiness</small></div>
      </div>

      <div className="grid4">
        <Card title="Resume ATS score"><div className="mini"><Ring value={ats ?? 0} size={92} />{ats == null && <small>Not analyzed yet</small>}</div></Card>
        <Card title="Job compatibility"><div className="mini"><Ring value={jm ?? 0} size={92} />{jm == null && <small>No job matched yet</small>}</div></Card>
        <Card title="Interview readiness"><div className="mini"><Ring value={(iv ?? 0) * 10} size={92} />{iv == null ? <small>No sessions yet</small> : <small>{interviews.length} session(s), avg {iv}/10</small>}</div></Card>
        <Card title="Roadmap progress"><div className="mini">{rp == null ? <small>No roadmap yet</small> : <><b className="big">{rp}%</b><Bar value={rp} /><small>{done} of {roadmap.weeks.length} weeks done</small></>}</div></Card>
      </div>

      <div className="grid-2">
        <Card title="Quick actions"><div className="quick">{quick.map(([id, I, t, s]) => <button key={id} className="q" onClick={() => go(id)}><I size={20} /><b>{t}</b><small>{s}</small></button>)}</div></Card>
        <div className="stack">
          <Card title="Improvement suggestions" icon={Sparkles}><ul className="list">{tips.map((t, i) => <li key={i}>{t}</li>)}</ul></Card>
          <Card title="Recent activity" icon={Clock}>
            {activities.length ? <ul className="feed">{activities.slice(0, 6).map((a) => <li key={a.id}><span>{a.text}</span><small>{fmt(a.at)}</small></li>)}</ul>
              : <Empty title="No activity yet" text="Analyze a resume or start an interview to see your progress here." />}
          </Card>
        </div>
      </div>
    </div>
  );
}
