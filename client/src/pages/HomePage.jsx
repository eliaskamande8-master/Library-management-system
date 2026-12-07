import { useEffect, useState } from 'react';
import API from '../lib/api';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setErrorMsg('');
    API.get('/books', { params: q ? { q } : {} })
      .then((r) => {
        // If the response is an array, save it. Otherwise, trigger the error.
        if (Array.isArray(r.data)) {
          setBooks(r.data);
        } else {
          setBooks([]);
          setErrorMsg('Received an invalid response from the server.');
        }
      })
      .catch((err) => {
        console.error("API Error:", err);
        setBooks([]);
        setErrorMsg('Failed to connect to the backend server. Please check if the backend URL is correct.');
      });
  }, [q]);

  return (
    <div className="glass-panel">
      <h1 style={{ color: '#1a1a1a', marginTop: 0 }}>Explore Our Catalog</h1>
      <p style={{ color: '#555', marginBottom: '24px' }}>Discover your next favorite book.</p>
      
      <SearchBar value={q} onChange={setQ} />
      
      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '16px', borderRadius: '8px', marginTop: '20px', fontWeight: 'bold' }}>
          ⚠️ {errorMsg}
        </div>
      )}

      <BookGrid books={books} />
    </div>
  );
}