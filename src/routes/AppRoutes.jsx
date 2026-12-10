import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from '../pages/public/LandingPage';
import AuthPage from '../pages/public/AuthPage';
import UserDashboardPage from '../pages/user/UserDashboardPage';
import BookCatalogPage from '../pages/user/BookCatalogPage';
import MyLibraryPage from '../pages/user/MyLibraryPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import NotFoundPage from '../pages/public/NotFoundPage';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<UserDashboardPage />} />
        <Route path="/catalog" element={<BookCatalogPage />} />
        <Route path="/my-library" element={<MyLibraryPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
