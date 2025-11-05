import api from './api';

export const chatService = {
  getMessages: async (matchId) => {
    const response = await api.get(`/chat/${matchId}/messages`);
    return response.data;
  },

  sendMessage: async (matchId, message) => {
    const response = await api.post(`/chat/${matchId}/messages`, { message });
    return response.data;
  },

  getMyChats: async () => {
    const response = await api.get('/chat/my-chats');
    return response.data;
  },
};

export default chatService;

