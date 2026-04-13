export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

export function saveAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export function getUser() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function roleHome(role) {
  if (role === 'student')  return '/student/offers';
  if (role === 'employer') return '/employer/students';
  if (role === 'admin')    return '/admin/students';
  return '/login';
}
