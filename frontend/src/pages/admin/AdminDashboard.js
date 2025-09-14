import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

// Admin Components
const AdminOverview = React.lazy(() => import('./AdminOverview'));
const UserManagement = React.lazy(() => import('./UserManagement'));
const StoreManagement = React.lazy(() => import('./StoreManagement'));

const AdminDashboard = () => {
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Fetch dashboard stats error:', error);
    } finally {
      setLoading(false);
    }
  };

  const isActive = (path) => {
    return location.pathname === path || 
           (path === '/admin' && location.pathname === '/admin');
  };

  if (loading) {
    return <LoadingSpinner message="Loading admin dashboard..." />;
  }

  return (
    <div className="container-fluid">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3 col-lg-2 px-0">
          <div className="admin-sidebar">
            <div className="p-3">
              <h5 className="text-white">Admin Panel</h5>
            </div>
            <nav className="nav flex-column">
              <Link 
                className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
                to="/admin"
              >
                📊 Dashboard
              </Link>
              <Link 
                className={`nav-link ${isActive('/admin/users') ? 'active' : ''}`}
                to="/admin/users"
              >
                👥 Users
              </Link>
              <Link 
                className={`nav-link ${isActive('/admin/stores') ? 'active' : ''}`}
                to="/admin/stores"
              >
                🏪 Stores
              </Link>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9 col-lg-10">
          <div className="p-4">
            <React.Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/" element={<AdminOverview stats={stats} />} />
                <Route path="/users" element={<UserManagement />} />
                <Route path="/stores" element={<StoreManagement />} />
              </Routes>
            </React.Suspense>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;