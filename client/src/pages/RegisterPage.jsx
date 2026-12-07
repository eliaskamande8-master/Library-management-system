import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../lib/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/register', form);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/');
    } catch {
      setError('Registration failed. Email might already be in use.');
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '400px', marginTop: '60px' }}>
      <h1 style={{ textAlign: 'center', color: '#1a1a1a', marginTop: 0 }}>Create an Account</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button type="submit" style={{ marginTop: '10px' }}>Sign Up</button>
        
        {error && <small style={{ color: '#ff4b2b', textAlign: 'center', marginTop: '10px', fontWeight: 'bold' }}>{error}</small>}
        
        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#555' }}>
          Already have an account? <Link to="/login" style={{ color: '#0284c7', fontWeight: 'bold', textDecoration: 'none' }}>Login</Link>
        </div>
      </form>
    </div>
  );
}