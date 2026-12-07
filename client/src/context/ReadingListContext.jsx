import { createContext, useContext, useEffect, useState } from 'react';
const Ctx = createContext(null);
export function ReadingListProvider({ children }) {
  const [list, setList] = useState(() => JSON.parse(localStorage.getItem('readingList') || '[]'));
  useEffect(() => { localStorage.setItem('readingList', JSON.stringify(list)); }, [list]);
  const add    = (book) => setList((l) => (l.find((b) => b.id === book.id) ? l : [...l, book]));
  const remove = (id)   => setList((l) => l.filter((b) => b.id !== id));
  const clear  = ()     => setList([]);
  return <Ctx.Provider value={{ list, add, remove, clear }}>{children}</Ctx.Provider>;
}
export const useReadingList = () => useContext(Ctx);
