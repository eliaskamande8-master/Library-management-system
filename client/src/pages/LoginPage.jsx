import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/');
    } catch {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '400px', marginTop: '60px' }}>
      <h1 style={{ textAlign: 'center', color: '#1a1a1a', marginTop: 0 }}>Welcome Back</h1>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" style={{ marginTop: '10px' }}>Login</button>
        
        {error && <small style={{ color: '#ff4b2b', textAlign: 'center', marginTop: '10px', fontWeight: 'bold' }}>{error}</small>}
        
        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#555' }}>
          No account? <Link to="/register" style={{ color: '#0284c7', fontWeight: 'bold', textDecoration: 'none' }}>Register here</Link>
        </div>
        
        <div style={{ textAlign: 'center', marginTop: '20px', padding: '10px', background: '#f8f9fa', borderRadius: '8px', fontSize: '12px', color: '#666' }}>
          <strong>Demo Accounts:</strong><br/>
          Admin: admin@lib.com / admin123<br/>
          User: user@lib.com / user123
        </div>
      </form>
    </div>
  );
}