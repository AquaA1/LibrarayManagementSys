import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from '../pages/public/LandingPage';
import AuthPage from '../pages/public/AuthPage';
import UserDashboardPage from '../pages/user/UserDashboardPage';
import BookCatalogPage from '../pages/user/BookCatalogPage';
import MyLibraryPage from '../pages/user/MyLibraryPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import NotFoundPage from '../pages/public/NotFoundPage';
import { RequireAdmin, RequireAuth } from './ProtectedRoute';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/catalog" element={<BookCatalogPage />} />

        {/* Authenticated User Routes (Students + Visitors + Admins) */}
        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<UserDashboardPage />} />
          <Route path="/my-library" element={<MyLibraryPage />} />
        </Route>

        {/* Admin-Only Routes */}
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
