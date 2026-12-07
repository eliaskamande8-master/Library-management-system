import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../lib/api';
import { useReadingList } from '../context/ReadingListContext';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [msg, setMsg] = useState('');
  const { add } = useReadingList();

  useEffect(() => { API.get(`/books/${id}`).then((r) => setBook(r.data)); }, [id]);

  const requestBorrow = async () => {
    try { 
      await API.post('/borrow-requests', { bookId: book.id }); 
      setMsg('Borrow request submitted successfully!'); 
    } catch { 
      setMsg('Please log in to request this book.'); 
    }
  };

  if (!book) return <div className="glass-panel" style={{ textAlign: 'center' }}>Loading...</div>;
  
  return (
    <div className="glass-panel" style={{ maxWidth: '800px' }}>
      <Link to="/" style={{ color: '#0284c7', textDecoration: 'none', fontWeight: 'bold' }}>← Back to Catalog</Link>
      <div style={{ marginTop: '20px' }}>
        <h1 style={{ color: '#1a1a1a', margin: '0 0 10px 0', fontSize: '32px' }}>{book.title}</h1>
        <h3 style={{ color: '#555', margin: '0 0 20px 0' }}>by {book.author}</h3>
        {book.genre && <span className="genre-badge" style={{ marginBottom: '20px', display: 'inline-block' }}>{book.genre.name}</span>}
        
        <p style={{ lineHeight: '1.6', fontSize: '16px', color: '#333', margin: '20px 0' }}>
          {book.description || "No description available for this book."}
        </p>
        
        <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
          <button onClick={() => add(book)}>Add to Reading List</button>
          <button onClick={requestBorrow} style={{ background: 'linear-gradient(to right, #11998e, #38ef7d)' }}>Request Borrow</button>
        </div>
        
        {msg && <p style={{ color: '#11998e', fontWeight: 'bold', marginTop: '20px', background: '#e6fffa', padding: '10px', borderRadius: '8px' }}>{msg}</p>}
      </div>
    </div>
  );
}