import React from 'react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title text-center mb-4">Profile</h2>
              
              <div className="row">
                <div className="col-sm-3">
                  <strong>Name:</strong>
                </div>
                <div className="col-sm-9">
                  {user.name}
                </div>
              </div>
              
              <hr />
              
              <div className="row">
                <div className="col-sm-3">
                  <strong>Email:</strong>
                </div>
                <div className="col-sm-9">
                  {user.email}
                </div>
              </div>
              
              <hr />
              
              <div className="row">
                <div className="col-sm-3">
                  <strong>Role:</strong>
                </div>
                <div className="col-sm-9">
                  <span className={`badge ${
                    user.role === 'admin' ? 'bg-danger' :
                    user.role === 'owner' ? 'bg-warning' : 'bg-primary'
                  }`}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
                </div>
              </div>
              
              <hr />
              
              <div className="row">
                <div className="col-sm-3">
                  <strong>Address:</strong>
                </div>
                <div className="col-sm-9">
                  {user.address}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;