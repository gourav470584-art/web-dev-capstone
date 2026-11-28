// Fetch wrapper: adds the access token, and on 401 tries the refresh token once.
const BASE = '/api';

export async function api(path, { method = 'GET', body } = {}) {
  const send = token => fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body ? JSON.stringify(body) : undefined
  });

  let res = await send(localStorage.getItem('access'));

  if (res.status === 401 && localStorage.getItem('refresh') && !path.startsWith('/auth/')) {
    const r = await fetch(BASE + '/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: localStorage.getItem('refresh') })
    });
    if (r.ok) {
      const d = await r.json();
      localStorage.setItem('access', d.accessToken);
      res = await send(d.accessToken);
    } else {
      localStorage.clear();
      window.location.href = '/login';
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
