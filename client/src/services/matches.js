import api from './api';

export const matchService = {
  requestConnection: async (requestId, donorId) => {
    const response = await api.post('/matches/request-connection', {
      requestId,
      donorId,
    });
    return response.data;
  },

  getMyDonorMatches: async () => {
    const response = await api.get('/matches/my-donor-matches');
    return response.data;
  },

  getMyRequestMatches: async () => {
    const response = await api.get('/matches/my-request-matches');
    return response.data;
  },

  acceptMatch: async (matchId) => {
    const response = await api.post(`/matches/${matchId}/accept`);
    return response.data;
  },

  declineMatch: async (matchId) => {
    const response = await api.post(`/matches/${matchId}/decline`);
    return response.data;
  },
};

export default matchService;

