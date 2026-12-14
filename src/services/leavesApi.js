import api from './api';

export const leavesApi = {
  getDrivers: () => api.get('/leaves/drivers/'),
  getLeaves: (params) => api.get('/leaves/', { params }),
  markLeave: (data) => api.post('/leaves/', data),
  cancelLeave: (id) => api.post(`/leaves/${id}/cancel/`),
};
