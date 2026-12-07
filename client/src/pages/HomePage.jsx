import { useEffect, useState } from 'react';
import API from '../lib/api';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    API.get('/books', { params: q ? { q } : {} }).then((r) => setBooks(r.data)).catch(() => setBooks([]));
  }, [q]);

  return (
    <div className="glass-panel">
      <h1 style={{ color: '#1a1a1a', marginTop: 0 }}>Explore Our Catalog</h1>
      <p style={{ color: '#555', marginBottom: '24px' }}>Discover your next favorite book.</p>
      <SearchBar value={q} onChange={setQ} />
      <BookGrid books={books} />
    </div>
  );
}