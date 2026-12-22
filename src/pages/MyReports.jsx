import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, credits } from '../api.js';

export default function MyReports() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/reports').then(setList).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);
  const act = (path, method, body) => api(path, method, body).then(load).catch(e => setError(e.message));

  return (
    <main className="page">
      <h1>My reports</h1>
      {error && <p className="error">{error}</p>}
      {list && <p><b>★ {credits(list)} Clean Credits</b></p>}
      {list?.length === 0 && <p>No reports yet. <Link to="/report">Report garbage</Link></p>}
      {list?.map(r => (
        <div className="card" key={r._id}>
          <b>{r.wasteType} at {r.landmark}, {r.area}</b>
          <span>{r.description}</span>
          <span className={'tag ' + r.status.replace(' ', '')}>{r.status}</span>
          <small>{new Date(r.date).toLocaleDateString()}</small>
          {r.status === 'Reported' && <div className="row">
            <Link className="btn" to="/report" state={{ report: r }}>Edit</Link>
            <button className="btn plain" onClick={() => window.confirm('Delete this report?') && act('/reports/' + r._id, 'DELETE')}>Delete</button>
          </div>}
          {r.status === 'Collected' && (r.confirmed ? <span>✅ You confirmed it is clean</span> : <div className="row">
            <span>Is it clean now?</span>
            <button className="btn" onClick={() => act(`/reports/${r._id}/verify`, 'PATCH', { clean: true })}>Yes</button>
            <button className="btn plain" onClick={() => act(`/reports/${r._id}/verify`, 'PATCH', { clean: false })}>No, reopen</button>
          </div>)}
        </div>
      ))}
    </main>
  );
}
