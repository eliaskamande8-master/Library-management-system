import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function Navbar() {
  const { readingList } = useReadingList();

  return (
    <nav className="navbar">
      <Link to="/">Library</Link>
      <Link to="/book-space">Book a Space</Link>
      <Link to="/reading-list">
        Reading List ({readingList.length})
      </Link>
      <Link to="/login">Login</Link>
    </nav>
  );
}