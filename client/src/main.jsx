import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function App() {
  const [reports, setReports] = useState([]);
  const [reportId, setReportId] = useState('');
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function run(label, task) {
    setBusy(label); setError('');
    try { await task(); } catch (e) { setError(e.message); }
    setBusy('');
  }

  useEffect(() => { run('', async () => setReports(await api('/api/reports'))); }, []);

  const upload = e => {
    e.preventDefault();
    const body = new FormData(e.target);
    run('Reading the report. This can take a few minutes.', async () => {
      const report = await api('/api/reports', { method: 'POST', body });
      setReports(r => [report, ...r]); setReportId(report._id); setReply(null);
    });
  };

  const ask = e => {
    e.preventDefault();
    setReply(null);
    run('Finding the answer', async () => setReply(await api('/api/ask', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId, question })
    })));
  };

  return (
    <main>
      <h1>Ask an annual report</h1>
      <form onSubmit={upload}>
        <input type="file" name="file" accept="application/pdf" required />
        <label>Start at PDF page <input type="number" name="from" min="1" defaultValue="1" /></label>
        <button disabled={!!busy}>Upload report</button>
      </form>
      <form onSubmit={ask}>
        <select value={reportId} onChange={e => { setReportId(e.target.value); setReply(null); }} required>
          <option value="">Choose a report</option>
          {reports.map(r => <option key={r._id} value={r._id}>{r.name} (pages {r.from} to {r.to})</option>)}
        </select>
        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="What were total assets?" required />
        <button disabled={!!busy}>Ask</button>
      </form>
      <p role="status">{busy}</p>
      {error && <p className="error">{error}</p>}
      {reply && <section>
        <p className="answer">{reply.answer}</p>
        {reply.sources.map((s, i) => <details key={i}><summary>PDF page {s.page}</summary><pre>{s.text}</pre></details>)}
      </section>}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
