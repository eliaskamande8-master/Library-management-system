import { Link } from 'react-router-dom';

function BookCard({ book }) {
  return (
    <Link
      to={`/books/${book.id}`}
      className="block rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <h2 className="text-lg font-semibold text-gray-900">{book.title}</h2>
      <p className="mt-1 text-sm text-gray-600">by {book.author}</p>
      {book.genre && (
        <span className="mt-3 inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
          {typeof book.genre === 'string' ? book.genre : book.genre.name}
        </span>
      )}
    </Link>
  );
}

export default BookCard;