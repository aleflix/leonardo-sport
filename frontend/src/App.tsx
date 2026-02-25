import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { EventDetail } from './pages/EventDetail';
import { Bookings } from './pages/Bookings';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminUsers } from './pages/AdminUsers';
import { AdminEvents } from './pages/AdminEvents';
import { AdminCategories } from './pages/AdminCategories';
import { AdminCandidacies } from './pages/AdminCandidacies';
import { CategoryDetail } from './pages/CategoryDetail';
import { NewsDetail } from './pages/NewsDetail';
import { Candidacy } from './pages/Candidacy';
import { Terms } from './pages/Terms';
import { Privacy } from './pages/Privacy';
import { Waiver } from './pages/Waiver';
import axios from './api/axios';

const ProtectedRoute = ({ children, requireAdmin = false, requireUser = false }: { children: React.ReactElement, requireAdmin?: boolean, requireUser?: boolean }) => {
  const { token, user } = useAuthStore();
  
  if (!token) {
    return <Navigate to="/login" />;
  }

  if (requireAdmin && user && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  if (requireUser && user && user.role === 'admin') {
    return <Navigate to="/admin" />;
  }

  return children;
};

function App() {
  const { token, user, setUser, logout, loading, setLoading } = useAuthStore();

  // Restore user data from token on app load
  useEffect(() => {
    const restoreUser = async () => {
      if (token && !user) {
        setLoading(true);
        try {
          const response = await axios.get('/users/profile');
          setUser(response.data);
        } catch (error) {
          console.error('Failed to restore user session:', error);
          logout();
        } finally {
          setLoading(false);
        }
      }
    };
    restoreUser();
  }, [token, user, setUser, logout, setLoading]);

  if (token && !user && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sport-teal"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/waiver" element={<Waiver />} />
        <Route path="/dashboard" element={<ProtectedRoute requireUser><Dashboard /></ProtectedRoute>} />
        <Route path="/category/:id" element={<ProtectedRoute requireUser><CategoryDetail /></ProtectedRoute>} />
        <Route path="/events/:id" element={<ProtectedRoute requireUser><EventDetail /></ProtectedRoute>} />
        <Route path="/news/:id" element={<ProtectedRoute requireUser><NewsDetail /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute requireUser><Bookings /></ProtectedRoute>} />
        <Route path="/candidacy" element={<ProtectedRoute requireUser><Candidacy /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/events" element={<ProtectedRoute requireAdmin><AdminEvents /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute requireAdmin><AdminCategories /></ProtectedRoute>} />
        <Route path="/admin/candidacies" element={<ProtectedRoute requireAdmin><AdminCandidacies /></ProtectedRoute>} />
        <Route 
          path="/" 
          element={
            token ? (
              user?.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />
            ) : (
              <Landing />
            )
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
