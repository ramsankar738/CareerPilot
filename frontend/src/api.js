// Thin API client. The browser only talks to our backend; the Gemini key stays server-side.
async function handle(res) {
  let body = {};
  try { body = await res.json(); } catch { /* ignore */ }
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status}). Is the backend running?`);
  return body;
}
export const post = (path, data) =>
  fetch(`/api${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    .then(handle).catch((e) => { throw new Error(e.message === 'Failed to fetch' ? 'Cannot reach the backend. Run "npm run dev" from the project root.' : e.message); });

export const extractFile = (file) => {
  const fd = new FormData(); fd.append('file', file);
  return fetch('/api/extract', { method: 'POST', body: fd }).then(handle);
};
export const health = () => fetch('/api/health').then(handle);
