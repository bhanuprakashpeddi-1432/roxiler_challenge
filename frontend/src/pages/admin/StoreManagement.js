import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StarRating from '../../components/StarRating';

const StoreManagement = () => {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('created_at');
  const [order, setOrder] = useState('DESC');
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newStore, setNewStore] = useState({
    name: '',
    email: '',
    address: '',
    owner_id: ''
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStores();
    fetchOwners();
  }, [search, sort, order, page]);

  const fetchStores = async (currentPage = page) => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        sort,
        order,
        ...(search && { search })
      };

      const response = await api.get('/admin/stores', { params });
      setStores(response.data.stores);
      setPagination(response.data.pagination);
      setPage(currentPage);
    } catch (error) {
      setError('Failed to fetch stores');
      console.error('Fetch stores error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOwners = async () => {
    try {
      const response = await api.get('/admin/users', {
        params: { role: 'owner', limit: 100 }
      });
      setOwners(response.data.users);
    } catch (error) {
      console.error('Fetch owners error:', error);
    }
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    setError('');

    try {
      const storeData = {
        ...newStore,
        owner_id: newStore.owner_id || null
      };
      await api.post('/admin/stores', storeData);
      setShowCreateModal(false);
      setNewStore({
        name: '',
        email: '',
        address: '',
        owner_id: ''
      });
      fetchStores();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create store');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteStore = async (storeId) => {
    if (!window.confirm('Are you sure you want to delete this store?')) {
      return;
    }

    try {
      await api.delete(`/admin/stores/${storeId}`);
      fetchStores();
    } catch (error) {
      alert('Failed to delete store');
    }
  };

  if (loading && stores.length === 0) {
    return <LoadingSpinner message="Loading stores..." />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Store Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          + Create Store
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Search stores..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="created_at">Date Created</option>
                <option value="name">Name</option>
                <option value="email">Email</option>
                <option value="address">Address</option>
              </select>
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
              >
                <option value="DESC">Descending</option>
                <option value="ASC">Ascending</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Stores Table */}
      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Owner</th>
              <th>Rating</th>
              <th>Ratings Count</th>
              <th>Address</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {stores.map(store => (
              <tr key={store.id}>
                <td>{store.id}</td>
                <td>{store.name}</td>
                <td>{store.email}</td>
                <td>
                  {store.owner ? (
                    <span className="badge bg-warning">
                      {store.owner.name}
                    </span>
                  ) : (
                    <span className="text-muted">No owner</span>
                  )}
                </td>
                <td>
                  <StarRating rating={store.averageRating} readonly />
                </td>
                <td>
                  <span className="badge bg-info">
                    {store.totalRatings}
                  </span>
                </td>
                <td className="text-truncate" style={{ maxWidth: '200px' }}>
                  {store.address}
                </td>
                <td>{new Date(store.created_at).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDeleteStore(store.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {stores.length === 0 && !loading && (
        <div className="text-center py-4">
          <p>No stores found</p>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <nav aria-label="Store pagination">
          <ul className="pagination justify-content-center">
            <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => fetchStores(page - 1)}
                disabled={page === 1}
              >
                Previous
              </button>
            </li>
            
            {[...Array(pagination.totalPages)].map((_, i) => (
              <li key={i + 1} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => fetchStores(i + 1)}
                >
                  {i + 1}
                </button>
              </li>
            ))}
            
            <li className={`page-item ${page === pagination.totalPages ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => fetchStores(page + 1)}
                disabled={page === pagination.totalPages}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}

      {/* Create Store Modal */}
      {showCreateModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create New Store</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCreateModal(false)}
                ></button>
              </div>
              <form onSubmit={handleCreateStore}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Store Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newStore.name}
                      onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={newStore.email}
                      onChange={(e) => setNewStore({...newStore, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Owner (Optional)</label>
                    <select
                      className="form-select"
                      value={newStore.owner_id}
                      onChange={(e) => setNewStore({...newStore, owner_id: e.target.value})}
                    >
                      <option value="">No owner assigned</option>
                      {owners.map(owner => (
                        <option key={owner.id} value={owner.id}>
                          {owner.name} ({owner.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Address</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={newStore.address}
                      onChange={(e) => setNewStore({...newStore, address: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={createLoading}
                  >
                    {createLoading ? 'Creating...' : 'Create Store'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreManagement;