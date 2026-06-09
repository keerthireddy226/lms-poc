import api from '@/lib/api';

export const getLearners = async (params = {}) => {
  const { data } = await api.get('/learners', { params });
  return data;
};

export const getMyCourses = async () => {
  const { data } = await api.get('/learners/my-courses');
  return data;
};

export const getMyResources = async (params = {}) => {
  const { data } = await api.get('/learners/my-resources', { params });
  return data;
};
