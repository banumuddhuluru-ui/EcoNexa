import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import CityScene from './CityScene.jsx';

const STEPS = [
  ['Spot it', 'Notice garbage on your street.', 'Note a landmark close to the spot, such as a shop, school or bus stop, so it is easy to find.'],
  ['Report it', 'Fill in one short form.', 'Describe the garbage and where it is, then send it. You need an account to report.'],
  ['Track it', 'Watch the status change.', 'Open My reports to see it move from Reported to In Progress to Collected.'],
  ['Confirm it', 'Check that the spot is clean.', 'Once it is marked Collected, confirm the spot is clean to collect Clean Credits.']
];

export default function Home({ user }) {
  const [data, setData] = useState(null);
  const [step, setStep] = useState(0);
  useEffect(() => { api('/public').then(setData).catch(() => {}); }, []);
  const next = !user ? '/signup' : user.role === 'admin' ? '/admin' : '/report';
  return (
    <main className="page">
      <section className="hero">
        <h1>Your street. Your voice. A cleaner city.</h1>
        <p>Report garbage, follow it until it is gone, and earn Clean Credits.</p>
        <Link className="btn gold" to={next}>{user?.role === 'admin' ? 'Open dashboard' : 'Report garbage'}</Link>
      </section>
      <CityScene />
      <h2>How it works</h2>
      <div className="grid">
        {STEPS.map(([title, text], i) => (
          <button type="button" key={title} className={'step' + (i === step ? ' active' : '')} aria-pressed={i === step} onClick={() => setStep(i)}>
            <span>{i + 1}</span><b>{title}</b>{text}
          </button>
        ))}
      </div>
      <div className="card detail" key={step} aria-live="polite">
        <progress value={step + 1} max={STEPS.length} aria-label="Step progress" />
        <b>Step {step + 1}: {STEPS[step][0]}</b>
        <p>{STEPS[step][2]}</p>
        <div className="row">
          {step > 0 && <button type="button" className="btn plain" onClick={() => setStep(step - 1)}>Back</button>}
          {step < STEPS.length - 1
            ? <button type="button" className="btn" onClick={() => setStep(step + 1)}>Next step</button>
            : <Link className="btn" to={next}>{user?.role === 'admin' ? 'Open dashboard' : 'Report garbage'}</Link>}
        </div>
      </div>
      <div className="gallery">
        {['street', 'before', 'after'].map(n => (
          <figure key={n}>
            <img src={`/photos/${n}.jpg`} alt={n + ' view of a street'} onError={e => { e.target.closest('figure').style.display = 'none'; }} />
            <figcaption>{n[0].toUpperCase() + n.slice(1)}</figcaption>
          </figure>
        ))}
      </div>
      {data && <>
        <div className="grid">
          <div className="stat gold"><b>{data.total}</b>reports in 6 months</div>
          <div className="stat teal"><b>{data.collected}</b>spots cleaned</div>
        </div>
        <h2>Clean City Heroes</h2>
        <div className="grid">
          {data.heroes.map((h, i) => <div className="card" key={i}><span className="trophy">{['🥇', '🥈', '🥉'][i]}</span><b>{h.name}</b>{h.done} cleanups</div>)}
          {!data.heroes.length && <p>No winners yet. Your report could be the first.</p>}
        </div>
        <h2>Neighbourhood scores</h2>
        {data.areas.map(a => <label key={a.name}>{a.name}: {a.score}% collected<progress value={a.score} max="100" /></label>)}
      </>}
    </main>
  );
}
