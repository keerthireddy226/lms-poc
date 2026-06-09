import api from '@/lib/api';

export const assignCourse = async (payload) => {
  const { data } = await api.post('/assignments/course', payload);
  return data;
};

export const getAssignments = async (params = {}) => {
  const { data } = await api.get('/assignments', { params });
  return data;
};

export const deleteAssignment = async (id) => {
  const { data } = await api.delete(`/assignments/${id}`);
  return data;
};
