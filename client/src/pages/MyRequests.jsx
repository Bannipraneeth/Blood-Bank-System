import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import bloodRequestService from '../services/bloodRequests';
import matchService from '../services/matches';

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const result = await bloodRequestService.getMyRequests();
      if (result.success) {
        setRequests(result.requests || []);
      }
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (request) => {
    setEditingId(request.id);
    setEditData({
      requiredUnits: request.required_units,
      urgency: request.urgency,
      notes: request.notes || '',
      status: request.status,
    });
  };

  const handleSave = async (id) => {
    try {
      const result = await bloodRequestService.updateRequest(id, editData);
      if (result.success) {
        setEditingId(null);
        await loadRequests();
      }
    } catch (error) {
      console.error('Failed to update request:', error);
      alert('Failed to update request');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to close this request?')) {
      return;
    }

    try {
      const result = await bloodRequestService.deleteRequest(id);
      if (result.success) {
        await loadRequests();
      }
    } catch (error) {
      console.error('Failed to delete request:', error);
      alert('Failed to close request');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-700"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Blood Requests</h1>
        <Link to="/request-blood" className="btn-primary">
          New Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">You haven't created any blood requests yet.</p>
          <Link to="/request-blood" className="btn-primary">
            Create Your First Request
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request.id} className="card">
              {editingId === request.id ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Required Units
                    </label>
                    <input
                      type="number"
                      value={editData.requiredUnits}
                      onChange={(e) => setEditData({ ...editData, requiredUnits: e.target.value })}
                      className="input-field"
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Urgency
                    </label>
                    <select
                      value={editData.urgency}
                      onChange={(e) => setEditData({ ...editData, urgency: e.target.value })}
                      className="input-field"
                    >
                      <option value="Immediate">Immediate</option>
                      <option value="Within 24 hours">Within 24 hours</option>
                      <option value="Within 48 hours">Within 48 hours</option>
                      <option value="Within 1 week">Within 1 week</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={editData.status}
                      onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                      className="input-field"
                    >
                      <option value="Active">Active</option>
                      <option value="Fulfilled">Fulfilled</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes
                    </label>
                    <textarea
                      value={editData.notes}
                      onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                      className="input-field"
                      rows="3"
                    />
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={() => handleSave(request.id)}
                      className="btn-primary"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{request.patient_name}</h3>
                      <p className="text-gray-600">
                        {request.required_blood_group} • {request.required_units} units
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded text-sm ${
                        request.status === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : request.status === 'Fulfilled'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Hospital</p>
                      <p className="font-medium">{request.hospital_name}</p>
                      <p className="text-sm text-gray-600">{request.hospital_address}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Location</p>
                      <p className="font-medium">
                        {request.patient_location_city} - {request.patient_location_pin}
                      </p>
                      <p className="text-sm text-gray-600">Urgency: {request.urgency}</p>
                    </div>
                  </div>

                  {request.notes && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">Notes</p>
                      <p className="text-gray-700">{request.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => handleEdit(request)}
                      className="btn-secondary text-sm"
                      disabled={request.status === 'Closed'}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(request.id)}
                      className="btn-secondary text-sm bg-red-100 hover:bg-red-200 text-red-800"
                    >
                      Close Request
                    </button>
                    <Link
                      to={`/chat`}
                      className="btn-primary text-sm"
                    >
                      View Matches
                    </Link>
                  </div>

                  <p className="text-xs text-gray-500 mt-4">
                    Created: {new Date(request.created_at).toLocaleString()}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRequests;

