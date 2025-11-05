import React, { useState, useEffect } from 'react';
import donorService from '../services/donors';

const DonorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    lastDonationDate: '',
    isSearchable: true,
    receiveNotifications: true,
    isOver18: null,
    isUnder65: null,
    weightOver50kg: null,
    recentTattoosPiercings: null,
    medicalHistory: '',
  });
  const [donationForm, setDonationForm] = useState({
    donationDate: '',
    location: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const result = await donorService.getProfile();
      if (result.success) {
        setProfile(result.profile);
        setDonations(result.donations || []);
        setFormData({
          lastDonationDate: result.profile.last_donation_date || '',
          isSearchable: result.profile.is_searchable !== false,
          receiveNotifications: result.profile.receive_notifications !== false,
          isOver18: result.profile.is_over_18,
          isUnder65: result.profile.is_under_65,
          weightOver50kg: result.profile.weight_over_50kg,
          recentTattoosPiercings: result.profile.recent_tattoos_piercings,
          medicalHistory: result.profile.medical_history || '',
        });
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    setErrors({ ...errors, [name]: '' });
  };

  const handleSave = async () => {
    setSaving(true);
    setErrors({});

    try {
      const result = await donorService.updateProfile({
        lastDonationDate: formData.lastDonationDate || null,
        isSearchable: formData.isSearchable,
        receiveNotifications: formData.receiveNotifications,
        isOver18: formData.isOver18,
        isUnder65: formData.isUnder65,
        weightOver50kg: formData.weightOver50kg,
        recentTattoosPiercings: formData.recentTattoosPiercings,
        medicalHistory: formData.medicalHistory,
      });

      if (result.success) {
        setProfile(result.profile);
        setEditing(false);
        await loadProfile();
      }
    } catch (error) {
      setErrors({ general: error.response?.data?.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddDonation = async (e) => {
    e.preventDefault();
    setErrors({});

    try {
      const result = await donorService.addDonation(donationForm);
      if (result.success) {
        setDonationForm({ donationDate: '', location: '' });
        await loadProfile();
      }
    } catch (error) {
      setErrors({ donation: error.response?.data?.message || 'Failed to add donation' });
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
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Donor Profile</h1>
        {!editing && (
          <button onClick={() => setEditing(true)} className="btn-primary">
            Edit Profile
          </button>
        )}
      </div>

      {errors.general && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {errors.general}
        </div>
      )}

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Profile Information</h2>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Donation Date
              </label>
              <input
                type="date"
                name="lastDonationDate"
                value={formData.lastDonationDate}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isSearchable"
                  checked={formData.isSearchable}
                  onChange={handleChange}
                  className="mr-2"
                />
                Allow users to find me in search results
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="receiveNotifications"
                  checked={formData.receiveNotifications}
                  onChange={handleChange}
                  className="mr-2"
                />
                Notify me about urgent requests in my area
              </label>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium">Medical Eligibility Questions</h3>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isOver18"
                  checked={formData.isOver18 === true}
                  onChange={(e) => setFormData({ ...formData, isOver18: e.target.checked })}
                  className="mr-2"
                />
                I am over 18 years old
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isUnder65"
                  checked={formData.isUnder65 === true}
                  onChange={(e) => setFormData({ ...formData, isUnder65: e.target.checked })}
                  className="mr-2"
                />
                I am under 65 years old
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="weightOver50kg"
                  checked={formData.weightOver50kg === true}
                  onChange={(e) => setFormData({ ...formData, weightOver50kg: e.target.checked })}
                  className="mr-2"
                />
                I weigh over 50kg
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="recentTattoosPiercings"
                  checked={formData.recentTattoosPiercings === false}
                  onChange={(e) => setFormData({ ...formData, recentTattoosPiercings: !e.target.checked })}
                  className="mr-2"
                />
                I have NOT had tattoos or piercings in the last 6 months
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Medical History (optional)
              </label>
              <textarea
                name="medicalHistory"
                value={formData.medicalHistory}
                onChange={handleChange}
                className="input-field"
                rows="4"
                placeholder="Any relevant medical information..."
              />
            </div>

            <div className="flex gap-4">
              <button onClick={handleSave} className="btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <span className="text-gray-600">Eligibility Status:</span>
              <span
                className={`ml-2 px-3 py-1 rounded ${
                  profile.eligibility_status === 'Eligible'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {profile.eligibility_status}
              </span>
            </div>
            {profile.last_donation_date && (
              <div>
                <span className="text-gray-600">Last Donation:</span>
                <span className="ml-2">
                  {new Date(profile.last_donation_date).toLocaleDateString()}
                </span>
              </div>
            )}
            {profile.eligibilityDetails?.daysUntilEligible > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800">
                  You will be eligible to donate again in {profile.eligibilityDetails.daysUntilEligible} days
                </p>
              </div>
            )}
            <div>
              <span className="text-gray-600">Searchable:</span>
              <span className="ml-2">{profile.is_searchable ? 'Yes' : 'No'}</span>
            </div>
            <div>
              <span className="text-gray-600">Receive Notifications:</span>
              <span className="ml-2">{profile.receive_notifications ? 'Yes' : 'No'}</span>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Donation Records</h2>

        {errors.donation && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {errors.donation}
          </div>
        )}

        <form onSubmit={handleAddDonation} className="mb-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Donation Date *
              </label>
              <input
                type="date"
                name="donationDate"
                value={donationForm.donationDate}
                onChange={(e) => setDonationForm({ ...donationForm, donationDate: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={donationForm.location}
                onChange={(e) => setDonationForm({ ...donationForm, location: e.target.value })}
                className="input-field"
                placeholder="Hospital or blood bank name"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Add Donation Record
          </button>
        </form>

        {donations.length === 0 ? (
          <p className="text-gray-500">No donation records yet</p>
        ) : (
          <div className="space-y-2">
            {donations.map((donation) => (
              <div key={donation.id} className="border rounded p-3">
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold">
                      {new Date(donation.donation_date).toLocaleDateString()}
                    </p>
                    {donation.location && (
                      <p className="text-sm text-gray-600">{donation.location}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DonorProfile;

