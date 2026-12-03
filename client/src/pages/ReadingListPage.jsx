import { useReadingList } from "../context/ReadingListContext";

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();

  return (
    <div>
      <h2>My Reading List ({readingList.length})</h2>
      {readingList.length === 0 ? (
        <p>No books saved yet.</p>
      ) : (
        <>
          <ul>
            {readingList.map((book) => (
              <li key={book.id}>
                {book.title}{" "}
                <button
                  onClick={() =>
                    dispatch({ type: "REMOVE_BOOK", payload: book.id })
                  }
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <button onClick={() => dispatch({ type: "CLEAR_LIST" })}>
            Clear List
          </button>
        </>
      )}
    </div>
  );
}