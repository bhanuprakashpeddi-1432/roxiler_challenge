import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';

const Stores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [ratingStore, setRatingStore] = useState(null);
  const [newRating, setNewRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);

  const { user, isAuthenticated } = useAuth();

  const fetchStores = async (currentPage = 1) => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 12,
        sort,
        order,
        ...(search && { search })
      };

      const response = await api.get('/stores', { params });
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

  useEffect(() => {
    fetchStores();
  }, [search, sort, order]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStores(1);
  };

  const handleSort = (field) => {
    if (sort === field) {
      setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSort(field);
      setOrder('ASC');
    }
  };

  const handleRateStore = (store) => {
    if (!isAuthenticated()) {
      alert('Please login to rate stores');
      return;
    }
    setRatingStore(store);
    setNewRating(store.userRating || 0);
  };

  const submitRating = async () => {
    if (newRating === 0) {
      alert('Please select a rating');
      return;
    }

    try {
      setSubmittingRating(true);
      await api.post(`/stores/${ratingStore.id}/rate`, { rating: newRating });
      
      // Update the store in the list
      setStores(stores.map(store => 
        store.id === ratingStore.id 
          ? { ...store, userRating: newRating }
          : store
      ));
      
      setRatingStore(null);
      setNewRating(0);
      
      // Refresh to get updated average rating
      fetchStores(page);
    } catch (error) {
      alert('Failed to submit rating');
      console.error('Submit rating error:', error);
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading stores..." />;
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Stores</h2>
        <div className="text-muted">
          {pagination.total} stores found
        </div>
      </div>

      {/* Search and Filter */}
      <div className="search-form">
        <form onSubmit={handleSearch}>
          <div className="row g-3 align-items-end">
            <div className="col-md-6">
              <label htmlFor="search" className="form-label">Search Stores</label>
              <input
                type="text"
                className="form-control"
                id="search"
                placeholder="Search by name or address..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label htmlFor="sort" className="form-label">Sort By</label>
              <select
                className="form-select"
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="name">Name</option>
                <option value="address">Address</option>
                <option value="created_at">Date Added</option>
              </select>
            </div>
            <div className="col-md-2">
              <label htmlFor="order" className="form-label">Order</label>
              <select
                className="form-select"
                id="order"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
              >
                <option value="ASC">A-Z</option>
                <option value="DESC">Z-A</option>
              </select>
            </div>
            <div className="col-md-1">
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </div>
          </div>
        </form>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Stores Grid */}
      <div className="row">
        {stores.map(store => (
          <div key={store.id} className="col-md-6 col-lg-4 mb-4">
            <div className="card store-card h-100">
              <div className="card-body">
                <h5 className="card-title">{store.name}</h5>
                <p className="card-text text-muted">{store.address}</p>
                <p className="card-text">
                  <small className="text-muted">📧 {store.email}</small>
                </p>
                
                {store.owner && (
                  <p className="card-text">
                    <small className="text-muted">👤 Owner: {store.owner.name}</small>
                  </p>
                )}

                <div className="mb-3">
                  <strong>Overall Rating:</strong>
                  <StarRating rating={store.averageRating} readonly />
                  <small className="text-muted">({store.totalRatings} ratings)</small>
                </div>

                {isAuthenticated() && (
                  <div className="mb-3">
                    <strong>Your Rating:</strong>
                    {store.userRating ? (
                      <StarRating rating={store.userRating} readonly />
                    ) : (
                      <span className="text-muted"> Not rated yet</span>
                    )}
                  </div>
                )}

                {isAuthenticated() && (
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => handleRateStore(store)}
                  >
                    {store.userRating ? 'Update Rating' : 'Rate Store'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {stores.length === 0 && !loading && (
        <div className="text-center py-5">
          <h4>No stores found</h4>
          <p className="text-muted">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <nav aria-label="Store pagination">
          <ul className="pagination">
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

      {/* Rating Modal */}
      {ratingStore && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Rate {ratingStore.name}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRatingStore(null)}
                ></button>
              </div>
              <div className="modal-body">
                <p>How would you rate this store?</p>
                <StarRating
                  rating={newRating}
                  onRatingChange={setNewRating}
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRatingStore(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={submitRating}
                  disabled={submittingRating || newRating === 0}
                >
                  {submittingRating ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Submitting...
                    </>
                  ) : (
                    'Submit Rating'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stores;