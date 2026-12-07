import { useEffect, useState } from 'react';
import API from '../lib/api';

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ spaceId: '', date: '' });
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [s, b] = await Promise.all([API.get('/spaces'), API.get('/bookings/mine')]);
    setSpaces(s.data); setBookings(b.data);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/bookings', { spaceId: Number(form.spaceId), date: form.date });
      setMsg('Booking requested successfully!');
      setForm({ spaceId: '', date: '' });
      load();
    } catch { setMsg('Failed to book space.'); }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '800px' }}>
      <h1 style={{ color: '#1a1a1a', marginTop: 0 }}>Book a Study Space</h1>
      <form onSubmit={submit} style={{ display: 'flex', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <select value={form.spaceId} onChange={(e) => setForm({ ...form, spaceId: e.target.value })} required style={{ flex: 1, minWidth: '200px', margin: 0 }}>
          <option value="">Select a space...</option>
          {spaces.map((s) => <option key={s.id} value={s.id}>{s.name} (cap {s.capacity})</option>)}
        </select>
        <input type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required style={{ flex: 1, minWidth: '200px', margin: 0 }} />
        <button type="submit" style={{ margin: 0 }}>Book Now</button>
      </form>
      
      {msg && <p style={{ color: '#11998e', fontWeight: 'bold', background: '#e6fffa', padding: '10px', borderRadius: '8px' }}>{msg}</p>}

      <h2 style={{ color: '#1a1a1a', marginTop: '40px' }}>My Bookings</h2>
      {bookings.length === 0 ? <p style={{ color: '#666' }}>No bookings yet.</p> : (
        <table>
          <thead>
            <tr><th>Space</th><th>Date & Time</th><th>Status</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td><strong>{b.space?.name}</strong></td>
                <td>{new Date(b.date).toLocaleString()}</td>
                <td>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold',
                    background: b.status === 'CONFIRMED' ? '#dcfce7' : b.status === 'CANCELLED' ? '#fee2e2' : '#fef9c3',
                    color: b.status === 'CONFIRMED' ? '#166534' : b.status === 'CANCELLED' ? '#991b1b' : '#854d0e'
                  }}>
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}