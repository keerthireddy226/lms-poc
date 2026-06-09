export const getToken = () =>
  typeof window !== 'undefined' ? localStorage.getItem('lms_token') : null;

export const getUser = () => {
  if (typeof window === 'undefined') return null;
  try {
    const u = localStorage.getItem('lms_user');
    return u ? JSON.parse(u) : null;
  } catch {
    return null;
  }
};

export const setAuth = (token, user) => {
  localStorage.setItem('lms_token', token);
  localStorage.setItem('lms_user', JSON.stringify(user));
};

export const clearAuth = () => {
  localStorage.removeItem('lms_token');
  localStorage.removeItem('lms_user');
};

export const isAuthenticated = () => !!getToken();
