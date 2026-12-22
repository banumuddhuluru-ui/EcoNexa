import { useEffect, useState } from 'react';
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ReportForm from './pages/ReportForm.jsx';
import MyReports from './pages/MyReports.jsx';
import Admin from './pages/Admin.jsx';

function Guard({ user, role, children }) {
  if (!user) return <Navigate to="/signup" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api('/auth/me').then(setUser)
      .catch(e => e.status === 401 && localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  function onAuth({ token, user }, fresh) {
    localStorage.setItem('token', token);
    setUser(user);
    navigate(user.role === 'admin' ? '/admin' : '/dashboard', { state: { fresh } });
  }
  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/');
  }
  if (loading) return <p className="page">Loading…</p>;
  const forUser = page => <Guard user={user} role="user">{page}</Guard>;

  return (
    <>
      <nav>
        <Link to="/" className="brand">EcoNexa</Link>
        {user?.role === 'user' && <><Link to="/dashboard">Dashboard</Link><Link to="/reports">My reports</Link></>}
        {user?.role !== 'admin' && <Link className="report-link" to={user ? '/report' : '/signup'}>Report Garbage</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user ? <button onClick={logout}>Log out</button> : <><Link to="/login">Log in</Link><Link to="/signup">Sign up</Link></>}
      </nav>
      <div className="kolam" />
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/login" element={<Auth key="login" onAuth={onAuth} />} />
        <Route path="/signup" element={<Auth key="signup" signup onAuth={onAuth} />} />
        <Route path="/dashboard" element={forUser(<Dashboard user={user} />)} />
        <Route path="/report" element={forUser(<ReportForm />)} />
        <Route path="/reports" element={forUser(<MyReports />)} />
        <Route path="/admin" element={<Guard user={user} role="admin"><Admin /></Guard>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}
