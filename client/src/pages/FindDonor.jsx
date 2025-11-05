import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import donorService from '../services/donors';
import matchService from '../services/matches';
import { useAuth } from '../context/AuthContext';

const FindDonor = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({
    bloodGroup: '',
    city: '',
    pinCode: '',
  });
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchPerformed, setSearchPerformed] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleChange = (e) => {
    setSearchData({ ...searchData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchData.city && !searchData.pinCode) {
      setError('Please provide either City or PIN Code');
      return;
    }

    setLoading(true);
    setError('');
    setSearchPerformed(true);

    try {
      const result = await donorService.search(searchData);
      if (result.success) {
        setDonors(result.donors || []);
      } else {
        setError(result.message || 'Search failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestConnection = async (donorId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // In a real app, you would need to select which request to connect with
    // For now, we'll show a message
    alert('Please go to your requests and use the "Request Connection" feature there.');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Find a Donor</h1>

      <div className="card mb-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label htmlFor="bloodGroup" className="block text-sm font-medium text-gray-700 mb-1">
              Blood Group *
            </label>
            <select
              id="bloodGroup"
              name="bloodGroup"
              value={searchData.bloodGroup}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Blood Group</option>
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                City
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={searchData.city}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="pinCode" className="block text-sm font-medium text-gray-700 mb-1">
                PIN Code
              </label>
              <input
                type="text"
                id="pinCode"
                name="pinCode"
                value={searchData.pinCode}
                onChange={handleChange}
                className="input-field"
                maxLength="6"
                pattern="[0-9]{6}"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button type="submit" className="w-full btn-primary" disabled={loading}>
            {loading ? 'Searching...' : 'Search Donors'}
          </button>
        </form>
      </div>

      {searchPerformed && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">
            Search Results ({donors.length} donors found)
          </h2>

          {donors.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No donors found matching your criteria. Try adjusting your search.
            </p>
          ) : (
            <div className="space-y-4">
              {donors.map((donor) => (
                <div
                  key={donor.id}
                  className="border rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-lg">Blood Group: {donor.bloodGroup}</span>
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            donor.status === 'Eligible'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {donor.status}
                        </span>
                      </div>
                      <p className="text-gray-600">Location: {donor.location}</p>
                    </div>
                    {isAuthenticated && (
                      <button
                        onClick={() => handleRequestConnection(donor.id)}
                        className="btn-primary text-sm"
                      >
                        Request Connection
                      </button>
                    )}
                  </div>
                  {!isAuthenticated && (
                    <p className="text-sm text-gray-500 mt-2">
                      <a href="/login" className="text-primary-700 hover:underline">
                        Login
                      </a>{' '}
                      to request a connection
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!isAuthenticated && (
        <div className="card mt-6 bg-primary-50">
          <p className="text-center text-gray-700">
            Want to post a blood request?{' '}
            <a href="/register" className="text-primary-700 font-semibold hover:underline">
              Register
            </a>{' '}
            or{' '}
            <a href="/login" className="text-primary-700 font-semibold hover:underline">
              Login
            </a>
          </p>
        </div>
      )}
    </div>
  );
};

export default FindDonor;

