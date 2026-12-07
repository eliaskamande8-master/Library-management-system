import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReadingListPage from './pages/ReadingListPage';
import SpaceBookingPage from './pages/SpaceBookingPage';
import AdminBooks from './pages/admin/AdminBooks';
import AdminBorrowRequests from './pages/admin/AdminBorrowRequests';
import AdminBookings from './pages/admin/AdminBookings';
export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reading-list" element={<ProtectedRoute><ReadingListPage /></ProtectedRoute>} />
        <Route path="/spaces" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
        <Route path="/admin/books" element={<ProtectedRoute admin><AdminBooks /></ProtectedRoute>} />
        <Route path="/admin/borrow-requests" element={<ProtectedRoute admin><AdminBorrowRequests /></ProtectedRoute>} />
        <Route path="/admin/bookings" element={<ProtectedRoute admin><AdminBookings /></ProtectedRoute>} />
      </Routes>
    </>
  );
}
