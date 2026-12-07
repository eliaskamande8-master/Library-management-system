import { useEffect, useState } from 'react';
import API from '../../lib/api';

export default function AdminBookings() {
  const [items, setItems] = useState([]);

  const load = () => API.get('/bookings').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const update = async (id, status) => { await API.put(`/bookings/${id}`, { status }); load(); };

  return (
    <div className="glass-panel">
      <h1 style={{ color: '#1a1a1a', marginTop: 0 }}>Admin — Space Bookings</h1>
      <table>
        <thead>
          <tr><th>User</th><th>Space</th><th>Date</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map((b) => (
            <tr key={b.id}>
              <td>{b.user?.email}</td>
              <td><strong>{b.space?.name}</strong></td>
              <td>{new Date(b.date).toLocaleString()}</td>
              <td>
                <span style={{ 
                    padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold',
                    background: b.status === 'CONFIRMED' ? '#dcfce7' : b.status === 'CANCELLED' ? '#fee2e2' : '#fef9c3',
                    color: b.status === 'CONFIRMED' ? '#166534' : b.status === 'CANCELLED' ? '#991b1b' : '#854d0e'
                  }}>{b.status}</span>
              </td>
              <td style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => update(b.id, 'CONFIRMED')} style={{ background: 'linear-gradient(to right, #11998e, #38ef7d)', padding: '6px 12px', fontSize: '12px' }}>Confirm</button>
                <button className="danger" onClick={() => update(b.id, 'CANCELLED')} style={{ padding: '6px 12px', fontSize: '12px' }}>Cancel</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}