import api from './api';

export const bloodRequestService = {
  create: async (requestData) => {
    const response = await api.post('/blood-requests', requestData);
    return response.data;
  },

  getMyRequests: async () => {
    const response = await api.get('/blood-requests/my-requests');
    return response.data;
  },

  getRequest: async (id) => {
    const response = await api.get(`/blood-requests/${id}`);
    return response.data;
  },

  updateRequest: async (id, updates) => {
    const response = await api.put(`/blood-requests/${id}`, updates);
    return response.data;
  },

  deleteRequest: async (id) => {
    const response = await api.delete(`/blood-requests/${id}`);
    return response.data;
  },
};

export default bloodRequestService;

