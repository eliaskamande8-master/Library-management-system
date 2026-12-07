import { useReadingList } from '../context/ReadingListContext';
import { Link } from 'react-router-dom';

export default function ReadingListPage() {
  const { list, remove, clear } = useReadingList();

  return (
    <div className="glass-panel" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ color: '#1a1a1a', margin: 0 }}>My Reading List</h1>
        {list.length > 0 && <button className="danger" onClick={clear}>Clear All</button>}
      </div>
      
      {list.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p style={{ color: '#666', fontSize: '18px' }}>Your reading list is empty.</p>
          <Link to="/" style={{ color: '#0284c7', fontWeight: 'bold', textDecoration: 'none' }}>Browse the catalog →</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '30px' }}>
          {list.map((b) => (
            <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <div>
                <strong style={{ fontSize: '18px', color: '#1a1a1a' }}>{b.title}</strong>
                <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '14px' }}>by {b.author}</p>
              </div>
              <button className="danger" onClick={() => remove(b.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}