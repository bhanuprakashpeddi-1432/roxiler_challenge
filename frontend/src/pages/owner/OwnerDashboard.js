import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StarRating from '../../components/StarRating';

const OwnerDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);
  const [storeRatings, setStoreRatings] = useState([]);
  const [ratingsLoading, setRatingsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/owner/dashboard');
      setDashboard(response.data);
    } catch (error) {
      setError('Failed to fetch dashboard data');
      console.error('Fetch dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStoreRatings = async (storeId) => {
    try {
      setRatingsLoading(true);
      const response = await api.get(`/owner/stores/${storeId}/ratings`);
      setStoreRatings(response.data);
      setSelectedStore(storeId);
    } catch (error) {
      alert('Failed to fetch store ratings');
      console.error('Fetch ratings error:', error);
    } finally {
      setRatingsLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading owner dashboard..." />;
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  const { summary, stores } = dashboard;

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Store Owner Dashboard</h2>

      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-primary">🏪 My Stores</h5>
              <h2 className="card-text">{summary.totalStores}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-success">⭐ Total Ratings</h5>
              <h2 className="card-text">{summary.totalRatings}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-warning">📊 Average Rating</h5>
              <h2 className="card-text">{summary.averageRating}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title text-info">🆕 Recent Ratings</h5>
              <h2 className="card-text">{summary.recentRatings}</h2>
              <small className="text-muted">Last 30 days</small>
            </div>
          </div>
        </div>
      </div>

      {/* Stores Performance */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">Store Performance</h5>
        </div>
        <div className="card-body">
          {stores.length === 0 ? (
            <p className="text-muted">No stores assigned to you yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Store Name</th>
                    <th>Average Rating</th>
                    <th>Total Ratings</th>
                    <th>Recent Ratings</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map(store => (
                    <tr key={store.id}>
                      <td>
                        <strong>{store.name}</strong>
                      </td>
                      <td>
                        <StarRating rating={store.averageRating} readonly />
                      </td>
                      <td>
                        <span className="badge bg-info">{store.totalRatings}</span>
                      </td>
                      <td>
                        <span className="badge bg-success">{store.recentRatings}</span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => fetchStoreRatings(store.id)}
                        >
                          View Ratings
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Store Ratings Modal */}
      {selectedStore && storeRatings && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Ratings for {storeRatings.store?.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedStore(null)}
                ></button>
              </div>
              <div className="modal-body">
                {ratingsLoading ? (
                  <LoadingSpinner message="Loading ratings..." />
                ) : (
                  <>
                    {/* Statistics */}
                    <div className="row mb-4">
                      <div className="col-md-4 text-center">
                        <h6>Average Rating</h6>
                        <StarRating 
                          rating={storeRatings.statistics?.averageRating || 0} 
                          readonly 
                        />
                      </div>
                      <div className="col-md-4 text-center">
                        <h6>Total Ratings</h6>
                        <h4>{storeRatings.statistics?.totalRatings || 0}</h4>
                      </div>
                      <div className="col-md-4">
                        <h6>Rating Distribution</h6>
                        {storeRatings.statistics?.ratingDistribution && 
                          Object.entries(storeRatings.statistics.ratingDistribution)
                            .reverse()
                            .map(([star, count]) => (
                              <div key={star} className="d-flex justify-content-between">
                                <span>{star} stars:</span>
                                <span>{count}</span>
                              </div>
                            ))
                        }
                      </div>
                    </div>

                    {/* Individual Ratings */}
                    <h6>Individual Ratings</h6>
                    {storeRatings.ratings?.length === 0 ? (
                      <p className="text-muted">No ratings yet.</p>
                    ) : (
                      <div className="table-responsive">
                        <table className="table table-sm">
                          <thead>
                            <tr>
                              <th>User</th>
                              <th>Rating</th>
                              <th>Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {storeRatings.ratings?.map(rating => (
                              <tr key={rating.id}>
                                <td>{rating.user?.name}</td>
                                <td>
                                  <StarRating rating={rating.rating} readonly />
                                </td>
                                <td>
                                  {new Date(rating.created_at).toLocaleDateString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Pagination for ratings */}
                    {storeRatings.pagination?.totalPages > 1 && (
                      <nav aria-label="Ratings pagination">
                        <ul className="pagination pagination-sm justify-content-center">
                          {/* Add pagination controls here if needed */}
                        </ul>
                      </nav>
                    )}
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedStore(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;