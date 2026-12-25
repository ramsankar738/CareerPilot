import { useState } from 'react';
import { Plus, Pencil, Trash2, Briefcase, Save } from 'lucide-react';
import { useApp } from '../store.jsx';
import { Card, Empty, ErrorBox } from '../ui.jsx';

const STATUS = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
const blank = { company: '', role: '', date: new Date().toISOString().slice(0, 10), status: 'Applied' };

export default function Tracker() {
  const { apps, setApps, log } = useApp();
  const [f, setF] = useState(blank); const [editId, setEditId] = useState(null); const [filter, setFilter] = useState('All'); const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  function save(e) {
    e.preventDefault(); setErr('');
    if (f.company.trim().length < 2) return setErr('Company name is required.');
    if (f.role.trim().length < 2) return setErr('Job role is required.');
    if (!f.date) return setErr('Pick the application date.');
    if (editId) { setApps(apps.map((a) => (a.id === editId ? { ...a, ...f } : a))); log(`Updated application: ${f.company}`); }
    else { setApps([{ id: Date.now(), ...f }, ...apps]); log(`Added application: ${f.role} at ${f.company}`); }
    setF(blank); setEditId(null);
  }
  const edit = (a) => { setEditId(a.id); setF({ company: a.company, role: a.role, date: a.date, status: a.status }); window.scrollTo(0, 0); };
  const del = (a) => confirm(`Delete application to ${a.company}?`) && setApps(apps.filter((x) => x.id !== a.id));
  const count = (s) => apps.filter((a) => a.status === s).length;
  const shown = filter === 'All' ? apps : apps.filter((a) => a.status === filter);

  return (
    <div className="stack">
      <div className="grid5">{STATUS.map((s) => <button key={s} className={`stat ${filter === s ? 'on' : ''} s-${s}`} onClick={() => setFilter(filter === s ? 'All' : s)}><b>{count(s)}</b><small>{s}</small></button>)}</div>
      <Card title={editId ? 'Edit application' : 'Add application'} icon={editId ? Pencil : Plus}>
        <form onSubmit={save} noValidate>
          <div className="grid4">
            <div><label className="lbl">Company</label><input value={f.company} maxLength={80} onChange={set('company')} /></div>
            <div><label className="lbl">Job role</label><input value={f.role} maxLength={80} onChange={set('role')} /></div>
            <div><label className="lbl">Date applied</label><input type="date" value={f.date} onChange={set('date')} /></div>
            <div><label className="lbl">Status</label><select value={f.status} onChange={set('status')}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <ErrorBox msg={err} />
          <button className="btn" type="submit"><Save size={16} />{editId ? 'Save changes' : 'Add application'}</button>
          {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setF(blank); setErr(''); }}>Cancel</button>}
        </form>
      </Card>
      <Card title={`Applications (${shown.length})`} action={<select className="sel-sm" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">{['All', ...STATUS].map((s) => <option key={s}>{s}</option>)}</select>}>
        {shown.length ? <div className="table">{shown.map((a) => (
          <div key={a.id} className="trow">
            <div className="grow"><b>{a.role}</b><small>{a.company} · {new Date(a.date).toLocaleDateString()}</small></div>
            <span className={`pill s-${a.status}`}>{a.status}</span>
            <button className="icon-btn" aria-label="Edit" onClick={() => edit(a)}><Pencil size={16} /></button>
            <button className="icon-btn" aria-label="Delete" onClick={() => del(a)}><Trash2 size={16} /></button>
          </div>))}</div>
          : <Empty icon={Briefcase} title={apps.length ? 'No applications with this status' : 'No applications yet'} text={apps.length ? 'Choose another filter.' : 'Add your first application above to start tracking your search.'} />}
      </Card>
    </div>
  );
}
