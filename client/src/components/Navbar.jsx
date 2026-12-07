import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const logout = () => { localStorage.clear(); nav('/login'); };
  const linkStyle = { color: '#fff', textDecoration: 'none', marginRight: '20px', fontWeight: '500', transition: 'opacity 0.2s' };

  return (
    <nav style={{ padding: '16px 24px', background: 'linear-gradient(to right, #141e30, #243b55)', color: '#fff', display: 'flex', alignItems: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}>
      <Link to="/" style={{ ...linkStyle, fontSize: '20px', fontWeight: 'bold', marginRight: '40px' }}>📚 Library</Link>
      
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Link to="/" style={linkStyle}>Home</Link>
        {user && <Link to="/reading-list" style={linkStyle}>My Reading List</Link>}
        {user && <Link to="/spaces" style={linkStyle}>Spaces</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin/books" style={linkStyle}>Admin Books</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin/borrow-requests" style={linkStyle}>Requests</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin/bookings" style={linkStyle}>Bookings</Link>}
      </div>
      
      <span style={{ flex: 1 }} />
      
      {user ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: '#a0aec0' }}>👤 {user.email}</span>
          <button onClick={logout} style={{ padding: '8px 16px', background: '#ff4b2b' }}>Logout</button>
        </div>
      ) : (
        <>
          <Link to="/login" style={linkStyle}>Login</Link>
          <Link to="/register" style={{ ...linkStyle, marginRight: 0 }}>Register</Link>
        </>
      )}
    </nav>
  );
}