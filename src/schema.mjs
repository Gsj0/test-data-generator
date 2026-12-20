// The shape of a booking, and how to make one that satisfies it.
export const FIRST_NAMES = ['Usif', 'Mona', 'Karim', 'Layla', 'Yusuf', 'Sara', 'Omar', 'Nour', 'أحمد', 'هدى'];
export const LAST_NAMES = ['Zac', 'Hassan', 'Ibrahim', 'Fahmy', 'Salem', 'Adel', 'زايد', 'منصور'];
export const NEEDS = ['', 'Breakfast', 'Late checkout', 'Airport pickup', 'مطار', 'Crib'];

export const RULES = {
  firstname: (b) => typeof b.firstname === 'string' && b.firstname.trim().length > 0 && b.firstname.length <= 50,
  lastname: (b) => typeof b.lastname === 'string' && b.lastname.trim().length > 0 && b.lastname.length <= 50,
  totalprice: (b) => Number.isInteger(b.totalprice) && b.totalprice >= 1 && b.totalprice <= 10000,
  depositpaid: (b) => typeof b.depositpaid === 'boolean',
  checkin: (b) => isIsoDate(b.checkin),
  checkout: (b) => isIsoDate(b.checkout) && isIsoDate(b.checkin) && b.checkout > b.checkin,
  email: (b) => typeof b.email === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email),
  additionalneeds: (b) => typeof b.additionalneeds === 'string' && b.additionalneeds.length <= 200,
};

export const RULE_NAMES = Object.keys(RULES);

export function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

export function isoDate(rng, baseDay, spreadDays) {
  const day = new Date(Date.UTC(2027, 0, 1) + (baseDay + Math.floor(rng() * spreadDays)) * 86400000);
  return day.toISOString().slice(0, 10);
}
