// client/src/pages/BooksPage.jsx
import { useReadingList } from "../context/ReadingListContext";

const SAMPLE_BOOKS = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin" },
  { id: 2, title: "Designing Data-Intensive Applications", author: "Martin Kleppmann" },
  { id: 3, title: "The Pragmatic Programmer", author: "Andrew Hunt & David Thomas" },
  { id: 4, title: "Refactoring", author: "Martin Fowler" },
];

export default function BooksPage() {
  const { readingList, dispatch } = useReadingList();

  return (
    <div>
      <h2>Library Books</h2>
      <ul>
        {SAMPLE_BOOKS.map((book) => {
          const isAdded = readingList.some((b) => b.id === book.id);
          return (
            <li key={book.id} style={{ marginBottom: "10px" }}>
              <strong>{book.title}</strong> by {book.author}{" "}
              <button
                disabled={isAdded}
                onClick={() => dispatch({ type: "ADD_BOOK", payload: book })}
              >
                {isAdded ? "Added ✓" : "Add to Reading List"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}