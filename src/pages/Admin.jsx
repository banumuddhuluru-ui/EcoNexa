import { useEffect, useState } from 'react';
import { api } from '../api.js';

const STATUS = ['Reported', 'In Progress', 'Collected'];

export default function Admin() {
  const [list, setList] = useState([]);
  const [repeats, setRepeats] = useState([]);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const load = () => Promise.all([api('/reports'), api('/reports/repeats')])
    .then(([a, b]) => { setList(a); setRepeats(b); setError(''); })
    .catch(e => setError(e.message));
  // Check for new reports every 30 seconds while the dashboard is open
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);
  const waiting = list.filter(r => r.status === 'Reported').length;
  const act = (path, method, body) => api(path, method, body).then(load).catch(e => setError(e.message));

  function download() {
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const rows = [['Date', 'Area', 'Landmark', 'Type', 'Status', 'Reported by', 'Reopened'],
      ...list.map(r => [new Date(r.date).toLocaleDateString(), r.area, r.landmark, r.wasteType, r.status, r.reportedBy?.name || '', r.reopened])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'econexa-reports.csv';
    a.click();
  }
  return (
    <main className="page">
      <h1>Municipality dashboard</h1>
      {error && <p className="error">{error}</p>}
      {waiting > 0 && <div className="card alert row" role="status">
        <b>New report alert: {waiting} {waiting === 1 ? 'report' : 'reports'} waiting for action</b>
        <button className="btn" onClick={() => setFilter('Reported')}>View</button>
      </div>}
      <div className="grid">
        {STATUS.map(s => <div className={'stat ' + s.replace(' ', '')} key={s}><b>{list.filter(r => r.status === s).length}</b>{s}</div>)}
      </div>
      {repeats.length > 0 && <div className="card alert">
        <b>Repeat Spot Radar (last 30 days)</b>
        {repeats.map(x => <span key={x._id.area + x._id.landmark}>{x._id.landmark}, {x._id.area}: {x.count} reports</span>)}
      </div>}
      <div className="row">
        <select value={filter} onChange={e => setFilter(e.target.value)}>{['All', ...STATUS].map(s => <option key={s}>{s}</option>)}</select>
        <button className="btn" onClick={download}>Download CSV</button>
      </div>
      {list.filter(r => filter === 'All' || r.status === filter).map(r => {
        const next = STATUS[STATUS.indexOf(r.status) + 1];
        return (
          <div className="card" key={r._id}>
            <b>{r.wasteType} at {r.landmark}, {r.area}</b>
            <span>{r.description}</span>
            <small>{r.reportedBy?.name}, {new Date(r.date).toLocaleDateString()}{r.reopened > 0 && `, reopened ${r.reopened} time(s)`}</small>
            <div className="row">
              <span className={'tag ' + r.status.replace(' ', '')}>{r.status}</span>
              {next && <button className="btn" onClick={() => act(`/reports/${r._id}/status`, 'PATCH', { status: next })}>Mark {next}</button>}
              <button className="btn plain" onClick={() => window.confirm('Delete this report?') && act('/reports/' + r._id, 'DELETE')}>Delete</button>
            </div>
          </div>
        );
      })}
    </main>
  );
}
