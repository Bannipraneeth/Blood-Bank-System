import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import bloodRequestService from '../services/bloodRequests';

const RequestBlood = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    patientName: '',
    requiredBloodGroup: '',
    requiredUnits: '',
    hospitalName: '',
    hospitalAddress: '',
    patientLocationCity: '',
    patientLocationPin: '',
    primaryContactName: '',
    primaryContactMobile: '',
    urgency: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const urgencyLevels = ['Immediate', 'Within 24 hours', 'Within 48 hours', 'Within 1 week'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const result = await bloodRequestService.create(formData);
      if (result.success) {
        navigate('/my-requests');
      } else {
        if (result.errors) {
          const errorObj = {};
          result.errors.forEach((err) => {
            errorObj[err.param] = err.msg;
          });
          setErrors(errorObj);
        } else {
          setErrors({ general: result.message || 'Failed to create request' });
        }
      }
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'An error occurred' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h1 className="text-3xl font-bold mb-6">Request Blood</h1>

        {errors.general && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="patientName" className="block text-sm font-medium text-gray-700 mb-1">
              Patient Name *
            </label>
            <input
              type="text"
              id="patientName"
              name="patientName"
              value={formData.patientName}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="requiredBloodGroup" className="block text-sm font-medium text-gray-700 mb-1">
                Required Blood Group *
              </label>
              <select
                id="requiredBloodGroup"
                name="requiredBloodGroup"
                value={formData.requiredBloodGroup}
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

            <div>
              <label htmlFor="requiredUnits" className="block text-sm font-medium text-gray-700 mb-1">
                Required Units *
              </label>
              <input
                type="number"
                id="requiredUnits"
                name="requiredUnits"
                value={formData.requiredUnits}
                onChange={handleChange}
                className="input-field"
                min="1"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="hospitalName" className="block text-sm font-medium text-gray-700 mb-1">
              Hospital Name *
            </label>
            <input
              type="text"
              id="hospitalName"
              name="hospitalName"
              value={formData.hospitalName}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="hospitalAddress" className="block text-sm font-medium text-gray-700 mb-1">
              Hospital Address *
            </label>
            <textarea
              id="hospitalAddress"
              name="hospitalAddress"
              value={formData.hospitalAddress}
              onChange={handleChange}
              className="input-field"
              rows="3"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="patientLocationCity" className="block text-sm font-medium text-gray-700 mb-1">
                Patient Location City *
              </label>
              <input
                type="text"
                id="patientLocationCity"
                name="patientLocationCity"
                value={formData.patientLocationCity}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label htmlFor="patientLocationPin" className="block text-sm font-medium text-gray-700 mb-1">
                Patient Location PIN *
              </label>
              <input
                type="text"
                id="patientLocationPin"
                name="patientLocationPin"
                value={formData.patientLocationPin}
                onChange={handleChange}
                className="input-field"
                maxLength="6"
                pattern="[0-9]{6}"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="primaryContactName" className="block text-sm font-medium text-gray-700 mb-1">
              Primary Contact Person Name *
            </label>
            <input
              type="text"
              id="primaryContactName"
              name="primaryContactName"
              value={formData.primaryContactName}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="primaryContactMobile" className="block text-sm font-medium text-gray-700 mb-1">
              Primary Contact Mobile *
            </label>
            <input
              type="tel"
              id="primaryContactMobile"
              name="primaryContactMobile"
              value={formData.primaryContactMobile}
              onChange={handleChange}
              className="input-field"
              required
            />
            <p className="text-xs text-gray-500 mt-1">This will be kept confidential</p>
          </div>

          <div>
            <label htmlFor="urgency" className="block text-sm font-medium text-gray-700 mb-1">
              Urgency *
            </label>
            <select
              id="urgency"
              name="urgency"
              value={formData.urgency}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Urgency</option>
              {urgencyLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="input-field"
              rows="3"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="flex-1 btn-primary"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/my-requests')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestBlood;

