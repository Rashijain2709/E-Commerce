// The messages shoppers see. The server checks everything again (server/routes).
export const filled = (value, message) => (String(value).trim() ? undefined : message);

export const email = (value) => filled(value, 'Please enter your email')
  ?? (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Please enter a complete email, like name@example.com');

export const newPassword = (value) => filled(value, 'Please choose a password')
  ?? (value.length < 8 ? 'Please use at least 8 characters' : undefined)
  ?? (new TextEncoder().encode(value).length > 72 ? 'This password is too long' : undefined);

export const phone = (value) => filled(value, 'Please enter your mobile number')
  ?? (/^[6-9]\d{9}$/.test(value.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')) ? undefined : 'Please enter a 10-digit Indian mobile number');

export const pin = (value) => filled(value, 'Please enter your PIN code')
  ?? (/^[1-9]\d{5}$/.test(value.replace(/\s/g, '')) ? undefined : 'Please enter a 6-digit PIN code');

export const amount = (value, message) => filled(value, message) ?? (Number(value) >= 0 ? undefined : 'This cannot be less than 0');
