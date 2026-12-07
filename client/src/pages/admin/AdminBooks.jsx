import { useEffect, useState } from 'react';
import API from '../../lib/api';

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [form, setForm] = useState({ title: '', author: '', description: '', genreId: '' });

  const load = async () => {
    const [b, g] = await Promise.all([API.get('/books'), API.get('/genres')]);
    setBooks(b.data); setGenres(g.data);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await API.post('/books', { ...form, genreId: form.genreId ? Number(form.genreId) : undefined });
    setForm({ title: '', author: '', description: '', genreId: '' }); load();
  };

  const remove = async (id) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    await API.delete(`/books/${id}`); load();
  };

  return (
    <div className="glass-panel">
      <h1 style={{ color: '#1a1a1a', marginTop: 0 }}>Admin — Manage Books</h1>
      
      <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <h3 style={{ marginTop: 0 }}>Add New Book</h3>
        <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ gridColumn: 'span 2' }} />
          <select value={form.genreId} onChange={(e) => setForm({ ...form, genreId: e.target.value })} style={{ gridColumn: 'span 2' }}>
            <option value="">-- Select Genre --</option>
            {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <button type="submit" style={{ gridColumn: 'span 2', justifySelf: 'start' }}>Add Book to Catalog</button>
        </form>
      </div>

      <table>
        <thead>
          <tr><th>Title</th><th>Author</th><th>Genre</th><th>Action</th></tr>
        </thead>
        <tbody>
          {books.map((b) => (
            <tr key={b.id}>
              <td><strong>{b.title}</strong></td>
              <td>{b.author}</td>
              <td>{b.genre?.name || '—'}</td>
              <td><button className="danger" onClick={() => remove(b.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}