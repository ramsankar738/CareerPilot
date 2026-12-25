import { Loader2, Inbox, FlaskConical, AlertCircle } from 'lucide-react';

export const Card = ({ title, icon: Icon, action, children, className = '' }) => (
  <section className={`card ${className}`}>
    {(title || action) && <header className="card-h"><h3>{Icon && <Icon size={17} />}{title}</h3>{action}</header>}
    {children}
  </section>
);

export function Ring({ value = 0, size = 124, label }) {
  const r = size / 2 - 9, c = 2 * Math.PI * r, v = Math.min(100, Math.max(0, value));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#38bdf8" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} />
      </svg>
      <div className="ring-n"><b>{Math.round(v)}</b>{label && <small>{label}</small>}</div>
    </div>
  );
}

export const Bar = ({ value = 0 }) => <div className="bar"><i style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;

export const Tags = ({ items = [], tone = 'blue' }) => <div className="tags">{items.map((t, i) => <span key={i} className={`tag ${tone}`}>{t}</span>)}</div>;

export const List = ({ items = [] }) => <ul className="list">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>;

export const Loading = ({ text = 'Working on it…' }) => <div className="loading"><Loader2 className="spin" size={22} /><span>{text}</span></div>;

export const Empty = ({ icon: Icon = Inbox, title, text, children }) => (
  <div className="empty"><div className="empty-i"><Icon size={26} /></div><h4>{title}</h4><p>{text}</p>{children}</div>
);

export const ErrorBox = ({ msg }) => msg ? <div className="alert err" role="alert"><AlertCircle size={17} />{msg}</div> : null;

export const DemoBanner = ({ show }) => show ? <div className="alert demo"><FlaskConical size={17} /><span><b>Demo mode:</b> these are sample results, not real AI output. Add your Gemini API key to .env for real analysis.</span></div> : null;

export function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

export const fmt = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', hour: undefined });
export const scoreTone = (n) => (n >= 75 ? 'good' : n >= 50 ? 'mid' : 'low');
