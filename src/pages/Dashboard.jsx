import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, credits } from '../api.js';

export default function Dashboard({ user }) {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const { state } = useLocation();
  useEffect(() => { api('/reports').then(setList).catch(e => setError(e.message)); }, []);
  const done = list.filter(r => r.status === 'Collected').length;
  const badge = done >= 15 ? 'Clean City Hero' : done >= 5 ? 'Street Guardian' : done >= 1 ? 'Starter' : 'No badge yet';
  return (
    <main className="page">
      <h1>{state?.fresh ? 'Welcome to EcoNexa' : 'Welcome back'}, {user.name}!</h1>
      <section className="hero">
        <p className="big">★ {credits(list)} Clean Credits</p>
        <p>🏅 {badge}</p>
      </section>
      {error && <p className="error">{error}</p>}
      <h2>What are you going to report today?</h2>
      <div className="grid">
        <Link className="btn gold" to="/report">Report garbage</Link>
        <Link className="btn" to="/reports">Track my reports ({list.length})</Link>
      </div>
    </main>
  );
}
