// The messages shoppers see. The server checks everything again (server/routes).
export const filled = (value, message) => (String(value).trim() ? undefined : message);

export const email = (value) => filled(value, 'Email is required')
  ?? (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Please enter a complete email, like name@example.com');

export const newPassword = (value) => filled(value, 'Password is required')
  ?? (value.length < 8 ? 'Please use at least 8 characters' : undefined)
  ?? (new TextEncoder().encode(value).length > 72 ? 'This password is too long' : undefined);

// What the two number boxes keep while someone types or pastes: digits only, and no more than fit.
export const phoneDigits = (value) => value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '').slice(0, 10);
export const pinDigits = (value) => value.replace(/\D/g, '').slice(0, 6);

// A wrong first digit can be pointed out straight away, before the number is complete.
export const phoneStart = (value) => (/^[01]/.test(value) ? 'A mobile number cannot start with 0 or 1' : undefined);
export const pinStart = (value) => (value.startsWith('0') ? 'A PIN code cannot start with 0' : undefined);

export const phone = (value) => filled(value, 'Mobile number is required')
  ?? phoneStart(value) ?? (/^[2-9]\d{9}$/.test(value) ? undefined : 'Please enter all 10 digits of your mobile number');

export const pin = (value) => filled(value, 'PIN code is required')
  ?? pinStart(value) ?? (/^[1-9]\d{5}$/.test(value) ? undefined : 'Please enter all 6 digits of your PIN code');

export const amount = (value, message) => filled(value, message) ?? (Number(value) >= 0 ? undefined : 'This cannot be less than 0');
