import React from 'react';

const AdminOverview = ({ stats }) => {
  if (!stats) {
    return <div>Loading statistics...</div>;
  }

  const { totals, usersByRole, recentActivity } = stats;

  return (
    <div>
      <h2 className="mb-4">Admin Dashboard</h2>

      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-primary">👥 Total Users</h5>
              <h2 className="card-text">{totals.users}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-success">🏪 Total Stores</h5>
              <h2 className="card-text">{totals.stores}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-warning">⭐ Total Ratings</h5>
              <h2 className="card-text">{totals.ratings}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* User Distribution */}
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">User Distribution by Role</h5>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-4">
                  <div className="p-3">
                    <h4 className="text-danger">{usersByRole.admin || 0}</h4>
                    <small>Admins</small>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3">
                    <h4 className="text-warning">{usersByRole.owner || 0}</h4>
                    <small>Owners</small>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3">
                    <h4 className="text-primary">{usersByRole.user || 0}</h4>
                    <small>Users</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Recent Activity (30 days)</h5>
            </div>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>New Users:</span>
                <span className="badge bg-primary">{recentActivity.newUsers}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>New Stores:</span>
                <span className="badge bg-success">{recentActivity.newStores}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span>New Ratings:</span>
                <span className="badge bg-warning">{recentActivity.newRatings}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Quick Actions</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-6">
              <h6>User Management</h6>
              <p className="text-muted">Create and manage user accounts</p>
              <a href="/admin/users" className="btn btn-outline-primary">
                Manage Users
              </a>
            </div>
            <div className="col-md-6">
              <h6>Store Management</h6>
              <p className="text-muted">Add and manage stores</p>
              <a href="/admin/stores" className="btn btn-outline-success">
                Manage Stores
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;