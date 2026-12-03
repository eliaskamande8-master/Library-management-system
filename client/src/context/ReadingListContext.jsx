import { createContext, useContext, useReducer, useEffect } from "react";

const ReadingListContext = createContext();
const STORAGE_KEY = "library_reading_list";

function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK": {
      const exists = state.some((book) => book.id === action.payload.id);
      if (exists) return state;
      return [...state, action.payload];
    }
    case "REMOVE_BOOK":
      return state.filter((book) => book.id !== action.payload);
    case "CLEAR_LIST":
      return [];
    case "SET_LIST":
      return Array.isArray(action.payload) ? action.payload : state;
    default:
      return state;
  }
}

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    [],
    loadInitialState
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
  }, [readingList]);

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error("useReadingList must be used inside a ReadingListProvider");
  }
  return context;
}