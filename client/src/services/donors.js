import api from './api';

export const donorService = {
  search: async (filters) => {
    const response = await api.post('/donors/search', filters);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/donors/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/donors/profile', profileData);
    return response.data;
  },

  addDonation: async (donationData) => {
    const response = await api.post('/donors/donations', donationData);
    return response.data;
  },
};

export default donorService;

