import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/genres`)
      .then((res) => setGenres(res.data))
      .catch((err) => console.error('Failed to load genres:', err));
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Library Catalog</h1>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} />
        </div>

        <select
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Sort by</option>
          <option value="title">Title</option>
          <option value="author">Author</option>
        </select>
      </div>

      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </main>
  );
}

export default HomePage;
import { useReadingList } from "../context/ReadingListContext";

// Inside your book card or list item:
const { dispatch } = useReadingList();

<button onClick={() => dispatch({ type: "ADD_BOOK", payload: book })}>
  Add to Reading List
</button>