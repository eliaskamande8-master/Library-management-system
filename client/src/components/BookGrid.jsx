import BookCard from './BookCard';
export default function BookGrid({ books }) {
  if (!books?.length) return <p style={{ color: '#777' }}>No books found.</p>;
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>{books.map((b) => <BookCard key={b.id} book={b} />)}</div>;
}
