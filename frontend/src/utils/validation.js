// Mirrors the backend rules. The backend is still the source of truth.
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
export const USERNAME_RE = /^[A-Za-z0-9_.-]{3,30}$/;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function validateImage(file) {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Only JPEG, PNG or WebP images are allowed.';
  if (file.size > MAX_IMAGE_BYTES) return 'Image must be 2 MB or smaller.';
  return null;
}

export function validateEmployee(v) {
  const e = {};
  if (!v.first_name.trim()) e.first_name = 'First name is required.';
  if (!v.last_name.trim()) e.last_name = 'Last name is required.';
  if (!v.email.trim()) e.email = 'Email is required.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (!v.position.trim()) e.position = 'Position is required.';
  if (!v.department.trim()) e.department = 'Department is required.';
  if (v.salary === '' || v.salary === null) e.salary = 'Salary is required.';
  else if (Number.isNaN(Number(v.salary)) || Number(v.salary) < 0) e.salary = 'Salary must be a positive number.';
  if (!v.date_of_joining) e.date_of_joining = 'Date of joining is required.';
  return e;
}
