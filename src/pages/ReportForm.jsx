import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const AREAS = ['Tiruvallur', 'Avadi', 'Poonamallee', 'Thiruverkadu', 'Ambattur'];
const TYPES = ['Household', 'Plastic', 'Construction', 'Other'];

export default function ReportForm() {
  const old = useLocation().state?.report;
  const [form, setForm] = useState({
    area: old?.area || '', landmark: old?.landmark || '',
    wasteType: old?.wasteType || TYPES[0], description: old?.description || ''
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!form.area.trim()) return setError('Enter your area or city');
    if (!form.landmark.trim()) return setError('Enter a landmark');
    if (form.description.trim().length < 10) return setError('Description needs at least 10 characters');
    setBusy(true);
    try {
      await api(old ? '/reports/' + old._id : '/reports', old ? 'PUT' : 'POST', form);
      navigate('/reports');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  const select = (name, label, options) => (
    <label>{label}<select name={name} value={form[name]} onChange={change}>{options.map(o => <option key={o}>{o}</option>)}</select></label>
  );
  return (
    <main className="page narrow">
      <h1>{old ? 'Edit report' : 'Report garbage'}</h1>
      <form onSubmit={submit}>
        <label>Area<input name="area" list="areas" value={form.area} onChange={change} placeholder="Type your area or city" /></label>
        <datalist id="areas">{AREAS.map(a => <option key={a} value={a} />)}</datalist>
        <label>Landmark<input name="landmark" value={form.landmark} onChange={change} placeholder="Near the bus stop" /></label>
        {select('wasteType', 'Waste type', TYPES)}
        <label>Description<textarea name="description" value={form.description} onChange={change} /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{old ? 'Save changes' : 'Submit report'}</button>
      </form>
    </main>
  );
}
