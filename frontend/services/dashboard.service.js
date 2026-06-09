import api from '@/lib/api';

export const getAdminDashboard = async () => {
  const { data } = await api.get('/dashboard/admin');
  return data;
};

export const getLearnerDashboard = async () => {
  const { data } = await api.get('/dashboard/learner');
  return data;
};
