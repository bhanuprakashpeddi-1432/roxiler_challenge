import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Stores from './pages/Stores';

// Import Bootstrap CSS and JS
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Lazy load heavy components
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const OwnerDashboard = React.lazy(() => import('./pages/owner/OwnerDashboard'));
const Profile = React.lazy(() => import('./pages/Profile'));
const ChangePassword = React.lazy(() => import('./pages/ChangePassword'));



function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <React.Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/stores" element={<Stores />} />
              <Route path="/" element={<Navigate to="/stores" replace />} />

              {/* Protected Routes */}
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/change-password" 
                element={
                  <ProtectedRoute>
                    <ChangePassword />
                  </ProtectedRoute>
                } 
              />

              {/* Admin Routes */}
              <Route 
                path="/admin/*" 
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Owner Routes */}
              <Route 
                path="/owner/*" 
                element={
                  <ProtectedRoute roles={['owner', 'admin']}>
                    <OwnerDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Unauthorized */}
              <Route 
                path="/unauthorized" 
                element={
                  <div className="container mt-5 text-center">
                    <h2>Access Denied</h2>
                    <p>You don't have permission to access this page.</p>
                  </div>
                } 
              />

              {/* 404 */}
              <Route 
                path="*" 
                element={
                  <div className="container mt-5 text-center">
                    <h2>Page Not Found</h2>
                    <p>The page you're looking for doesn't exist.</p>
                  </div>
                } 
              />
            </Routes>
          </React.Suspense>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
