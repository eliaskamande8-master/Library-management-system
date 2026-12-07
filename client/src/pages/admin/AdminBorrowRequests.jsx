import { useEffect, useState } from 'react';
import API from '../../lib/api';

export default function AdminBorrowRequests() {
  const [items, setItems] = useState([]);

  const load = () => API.get('/borrow-requests').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const update = async (id, status) => { await API.put(`/borrow-requests/${id}`, { status }); load(); };

  return (
    <div className="glass-panel">
      <h1 style={{ color: '#1a1a1a', marginTop: 0 }}>Admin — Borrow Requests</h1>
      <table>
        <thead>
          <tr><th>User</th><th>Book</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <td>{r.user?.email}</td>
              <td><strong>{r.book?.title}</strong></td>
              <td>
                <span style={{ 
                    padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold',
                    background: r.status === 'APPROVED' ? '#dcfce7' : r.status === 'REJECTED' ? '#fee2e2' : '#fef9c3',
                    color: r.status === 'APPROVED' ? '#166534' : r.status === 'REJECTED' ? '#991b1b' : '#854d0e'
                  }}>{r.status}</span>
              </td>
              <td style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => update(r.id, 'APPROVED')} style={{ background: 'linear-gradient(to right, #11998e, #38ef7d)', padding: '6px 12px', fontSize: '12px' }}>Approve</button>
                <button className="danger" onClick={() => update(r.id, 'REJECTED')} style={{ padding: '6px 12px', fontSize: '12px' }}>Reject</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}