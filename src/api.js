export const TOKEN_KEY = 'retail-rush-token';

/** Calls the shop's API. Throws an Error with a message that can be shown as it is. */
export const api = async (path, { method = 'GET', body, signal } = {}) => {
  const token = localStorage.getItem(TOKEN_KEY);
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method, signal,
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Could not reach the shop. Please check your connection and try again.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    const error = new Error(data?.message ?? 'Something went wrong. Please try again.');
    error.status = res.status;
    if (res.status === 401 && token) window.dispatchEvent(new Event('retail-rush-logged-out'));
    throw error;
  }
  return data;
};

export const money = (paise) => (paise / 100).toLocaleString('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2,
});
export const date = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
