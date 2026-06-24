export function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pos_token') : null;
}

export function setToken(token: string) {
  localStorage.setItem('pos_token', token);
}

export function removeToken() {
  localStorage.removeItem('pos_token');
  localStorage.removeItem('pos_user');
}

export function getUser() {
  const u = typeof window !== 'undefined' ? localStorage.getItem('pos_user') : null;
  return u ? JSON.parse(u) : null;
}

export function setUser(user: object) {
  localStorage.setItem('pos_user', JSON.stringify(user));
}

export function isAdmin() {
  return getUser()?.role === 'admin';
}
