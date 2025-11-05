import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import bloodRequestService from '../services/bloodRequests';
import matchService from '../services/matches';
import notificationService from '../services/notifications';

const Dashboard = () => {
  const [requests, setRequests] = useState([]);
  const [matches, setMatches] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [requestsRes, matchesRes, notificationsRes] = await Promise.all([
        bloodRequestService.getMyRequests(),
        matchService.getMyRequestMatches(),
        notificationService.getNotifications(true),
      ]);

      setRequests(requestsRes.requests || []);
      setMatches(matchesRes.matches || []);
      setNotifications(notificationsRes.notifications || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(notifications.filter((n) => n.id !== id));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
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
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="text-2xl font-bold text-primary-700 mb-2">{requests.length}</div>
          <div className="text-gray-600">Active Requests</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold text-green-600 mb-2">{matches.length}</div>
          <div className="text-gray-600">Matches</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold text-blue-600 mb-2">{notifications.length}</div>
          <div className="text-gray-600">Unread Notifications</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Requests */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">My Blood Requests</h2>
            <Link to="/request-blood" className="btn-primary text-sm">
              New Request
            </Link>
          </div>
          {requests.length === 0 ? (
            <p className="text-gray-500">No requests yet</p>
          ) : (
            <div className="space-y-3">
              {requests.slice(0, 5).map((request) => (
                <div key={request.id} className="border-b pb-3 last:border-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{request.patient_name}</p>
                      <p className="text-sm text-gray-600">
                        {request.required_blood_group} • {request.required_units} units
                      </p>
                      <p className="text-xs text-gray-500">{request.urgency}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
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
                </div>
              ))}
              {requests.length > 5 && (
                <Link to="/my-requests" className="text-primary-700 text-sm hover:underline">
                  View all requests →
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Notifications</h2>
          {notifications.length === 0 ? (
            <p className="text-gray-500">No unread notifications</p>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map((notification) => (
                <div
                  key={notification.id}
                  className="border-b pb-3 last:border-0 cursor-pointer hover:bg-gray-50 p-2 rounded"
                  onClick={() => markNotificationAsRead(notification.id)}
                >
                  <p className="font-semibold text-sm">{notification.title}</p>
                  <p className="text-xs text-gray-600">{notification.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(notification.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid md:grid-cols-3 gap-4">
        <Link to="/request-blood" className="card hover:shadow-lg transition cursor-pointer">
          <div className="text-3xl mb-2">🩸</div>
          <h3 className="font-semibold">Request Blood</h3>
          <p className="text-sm text-gray-600">Post a new blood requirement</p>
        </Link>
        <Link to="/find-donor" className="card hover:shadow-lg transition cursor-pointer">
          <div className="text-3xl mb-2">🔍</div>
          <h3 className="font-semibold">Find Donor</h3>
          <p className="text-sm text-gray-600">Search for available donors</p>
        </Link>
        <Link to="/donor-profile" className="card hover:shadow-lg transition cursor-pointer">
          <div className="text-3xl mb-2">👤</div>
          <h3 className="font-semibold">Donor Profile</h3>
          <p className="text-sm text-gray-600">Manage your donor profile</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;

