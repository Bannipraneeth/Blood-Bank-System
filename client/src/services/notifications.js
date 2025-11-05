import api from './api';

export const notificationService = {
  getNotifications: async (unreadOnly = false) => {
    const response = await api.get(`/users/notifications?unreadOnly=${unreadOnly}`);
    return response.data;
  },

  markAsRead: async (notificationId) => {
    const response = await api.put(`/users/notifications/${notificationId}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.put('/users/notifications/read-all');
    return response.data;
  },
};

export default notificationService;

