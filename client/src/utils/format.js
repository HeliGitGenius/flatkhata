const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function formatMoney(paise) {
  return rupees.format(paise / 100);
}

/** Turns "250.5" into 25050. Returns null if the text is not a valid amount. */
export function parseRupees(text) {
  const clean = text.trim().replaceAll(',', '');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  // Rounding is needed because 19.99 * 100 is 1998.9999999999998 in JavaScript.
  return Math.round(Number(clean) * 100);
}

export function formatDate(isoDate) {
  // Dates are stored as midnight UTC, so read them back in UTC as well.
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Today as YYYY-MM-DD in the user's own time zone. */
export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
