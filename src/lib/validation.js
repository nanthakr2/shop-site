export const AVAILABLE_TIME_SLOTS = [
  '10:00 AM – 11:00 AM',
  '11:00 AM – 12:00 PM',
  '12:00 PM – 01:00 PM',
  '01:00 PM – 02:00 PM',
  '02:00 PM – 03:00 PM',
  '03:00 PM – 04:00 PM',
  '04:00 PM – 05:00 PM',
  '05:00 PM – 06:00 PM',
  '06:00 PM – 07:00 PM',
  '07:00 PM – 08:00 PM',
  '08:00 PM – 09:00 PM',
  '09:00 PM – 10:00 PM',
];

export function sanitizeMobile(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 10);
}

export function validateOrderForm(form) {
  const errors = {};

  if (!form.name || form.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  const mobile = sanitizeMobile(form.mobile);
  if (!/^[0-9]{10}$/.test(mobile)) {
    errors.mobile = 'Mobile number must be exactly 10 digits.';
  }

  if (!form.address || form.address.trim().length < 8) {
    errors.address = 'Please enter a complete delivery address in Ariyalur.';
  }

  if (!form.availableTime || !AVAILABLE_TIME_SLOTS.includes(form.availableTime)) {
    errors.availableTime = 'Please choose an available time between 10 AM and 10 PM.';
  }

  return errors;
}

export function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `VG-${y}${m}${d}-${rand}`;
}

export function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `vg-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}
