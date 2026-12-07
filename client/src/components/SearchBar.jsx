export default function SearchBar({ value, onChange }) {
  return <input placeholder="Search by title or author..." value={value} onChange={(e) => onChange(e.target.value)} style={{ padding: 8, width: 320, border: '1px solid #ccc', borderRadius: 6 }} />;
}
