export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed'), { status: res.status });
  return data;
}
// +5 accepted, +5 more when collected, +3 when the citizen confirms
export const credits = list => list.reduce((sum, r) =>
  sum + (r.status === 'In Progress' ? 5 : r.status === 'Collected' ? 10 : 0) + (r.confirmed ? 3 : 0), 0);
