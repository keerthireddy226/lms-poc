import api from '@/lib/api';

export const getResources = async (params = {}) => {
  const { data } = await api.get('/resources', { params });
  return data;
};

export const createResource = async (formData) => {
  const { data } = await api.post('/resources', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const updateResource = async (id, formData) => {
  const { data } = await api.put(`/resources/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const deleteResource = async (id) => {
  const { data } = await api.delete(`/resources/${id}`);
  return data;
};
