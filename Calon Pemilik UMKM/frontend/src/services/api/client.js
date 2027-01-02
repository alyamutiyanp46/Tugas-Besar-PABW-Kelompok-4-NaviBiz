const BASE_URL = 'http://localhost/TUBES_WEBPRO_ZALFAA/backend/index.php';

export function getUserId() {
  return parseInt(localStorage.getItem('user_id') || '0', 10);
}

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return res.json();
}