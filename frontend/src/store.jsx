import { createContext, useContext, useEffect, useState, useCallback } from 'react';

/** useState that persists to localStorage (safe against corrupt data). */
export function useLocal(key, initial) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem('cp:' + key); return s ? JSON.parse(s) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem('cp:' + key, JSON.stringify(v)); } catch { /* storage full */ } }, [key, v]);
  return [v, setV];
}

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useLocal('user', { name: '' });
  const [resume, setResume] = useLocal('resume', { text: '', name: '' });
  const [analysis, setAnalysis] = useLocal('analysis', null);
  const [match, setMatch] = useLocal('match', null);
  const [interviews, setInterviews] = useLocal('interviews', []);
  const [roadmap, setRoadmap] = useLocal('roadmap', null);
  const [apps, setApps] = useLocal('apps', []);
  const [activities, setActivities] = useLocal('activities', []);
  const [chat, setChat] = useLocal('chat', []);
  const [demoSeen, setDemoSeen] = useState(false);

  const log = useCallback((text) => setActivities((a) => [{ id: Date.now(), text, at: new Date().toISOString() }, ...a].slice(0, 15)), [setActivities]);
  const reset = () => { Object.keys(localStorage).filter((k) => k.startsWith('cp:')).forEach((k) => localStorage.removeItem(k)); location.reload(); };

  return <Ctx.Provider value={{ user, setUser, resume, setResume, analysis, setAnalysis, match, setMatch, interviews, setInterviews, roadmap, setRoadmap, apps, setApps, activities, log, chat, setChat, demoSeen, setDemoSeen, reset }}>{children}</Ctx.Provider>;
}
