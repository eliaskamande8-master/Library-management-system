import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <div className="book-card">
      <div>
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        {book.genre && <span className="genre-badge">{book.genre.name}</span>}
      </div>
      <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
        <Link to={`/books/${book.id}`} style={{ color: '#0284c7', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>
          View details →
        </Link>
      </div>
    </div>
  );
}