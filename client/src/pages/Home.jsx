import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="text-center py-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Connecting Lives, One Donation at a Time
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          A secure platform connecting blood donors with recipients, ensuring timely access to life-saving blood donations.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/request-blood" className="btn-primary text-lg px-8 py-3">
            Request Blood
          </Link>
          <Link to="/find-donor" className="btn-secondary text-lg px-8 py-3">
            Find a Donor
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-semibold mb-2">Register</h3>
            <p className="text-gray-600">
              Create an account as a donor or recipient. Verify your email to get started.
            </p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold mb-2">Search & Request</h3>
            <p className="text-gray-600">
              Search for donors by blood group and location, or post a blood request.
            </p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-2">Connect Securely</h3>
            <p className="text-gray-600">
              Our anonymous matching system connects you securely through in-platform chat.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="bg-primary-50 rounded-lg p-12 text-center my-16">
          <h2 className="text-3xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-lg text-gray-700 mb-6">
            Join our community of donors and help save lives.
          </p>
          <Link to="/register" className="btn-primary text-lg px-8 py-3">
            Become a Donor
          </Link>
        </section>
      )}

      {/* Stats Section */}
      <section className="py-16">
        <div className="grid md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-primary-700 mb-2">100+</div>
            <div className="text-gray-600">Active Donors</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary-700 mb-2">50+</div>
            <div className="text-gray-600">Blood Requests</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary-700 mb-2">30+</div>
            <div className="text-gray-600">Successful Matches</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary-700 mb-2">24/7</div>
            <div className="text-gray-600">Available</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

