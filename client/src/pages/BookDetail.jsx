import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    axios
      .get(`${import.meta.env.VITE_API_URL}/books/${id}`)
      .then((res) => {
        if (active) setBook(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Could not load book details.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="mx-auto max-w-3xl px-4 py-10 text-sm text-gray-600">Loading book...</div>;
  }

  if (error || !book) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="mb-3 text-sm text-red-600">{error || 'Book not found.'}</p>
        <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
          &larr; Back to catalog
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
        &larr; Back to catalog
      </Link>

      <article className="mt-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">{book.title}</h1>
        <p className="mt-1 text-base text-gray-600">by {book.author}</p>
        {book.description && (
          <p className="mt-4 text-sm leading-relaxed text-gray-700">{book.description}</p>
        )}
      </article>
    </main>
  );
}

export default BookDetail;