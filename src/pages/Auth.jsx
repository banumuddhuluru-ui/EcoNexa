import { useState } from 'react';
import { api } from '../api.js';

export default function Auth({ signup, onAuth }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (signup && !form.name.trim()) return setError('Enter your name');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (form.password.length < 6) return setError('Password needs at least 6 characters');
    setBusy(true);
    try {
      onAuth(await api(signup ? '/auth/register' : '/auth/login', 'POST', form), signup);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <main className="page narrow">
      <h1>{signup ? 'Create your account' : 'Log in'}</h1>
      <form onSubmit={submit} noValidate>
        {signup && <label>Name<input name="name" value={form.name} onChange={change} /></label>}
        <label>Email<input name="email" type="email" value={form.email} onChange={change} /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={change} /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{signup ? 'Sign up' : 'Log in'}</button>
      </form>
    </main>
  );
}
