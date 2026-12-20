import { makeRng, int, pick } from './rng.mjs';
import { FIRST_NAMES, LAST_NAMES, NEEDS, RULE_NAMES, isoDate } from './schema.mjs';
import { violations } from './validate.mjs';

const slug = (value) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'guest';

function makeBooking(rng, index) {
  const firstname = pick(rng, FIRST_NAMES);
  const lastname = pick(rng, LAST_NAMES);
  const checkin = isoDate(rng, 0, 300);
  const checkinDate = Date.parse(checkin);
  const checkout = new Date(checkinDate + int(rng, 1, 14) * 86400000).toISOString().slice(0, 10);
  return {
    firstname,
    lastname,
    email: `guest${index}.${slug(firstname)}@example.test`,
    totalprice: int(rng, 40, 900),
    depositpaid: rng() < 0.5,
    checkin,
    checkout,
    additionalneeds: pick(rng, NEEDS),
  };
}

// Break exactly one rule. The broken row is then read back through the same
// validator the check uses, because one break can trip a second rule: an
// unparseable checkin also fails the checkout rule, which compares the two.
function breakOne(rng, booking, index) {
  const rule = pick(rng, RULE_NAMES);
  const broken = { ...booking };
  if (rule === 'firstname') broken.firstname = '';
  if (rule === 'lastname') broken.lastname = 'A'.repeat(60);
  if (rule === 'totalprice') broken.totalprice = -Math.abs(booking.totalprice);
  if (rule === 'depositpaid') broken.depositpaid = 'yes';
  if (rule === 'checkin') broken.checkin = '19-12-2026';
  if (rule === 'checkout') broken.checkout = booking.checkin;
  if (rule === 'email') broken.email = `not-an-email-${index}`;
  if (rule === 'additionalneeds') broken.additionalneeds = 'x'.repeat(201);
  return { booking: broken, rules: violations(broken) };
}

// Pick exactly `count` row indexes to break, using the seeded generator so the
// choice is reproducible. Drawing a coin per row does not give an exact count.
function chooseInvalid(rng, rows, count) {
  const indexes = Array.from({ length: rows }, (_, i) => i);
  for (let i = indexes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }
  return new Set(indexes.slice(0, count));
}

export function generate({ rows, seed, invalidShare }) {
  const rng = makeRng(seed);
  const bookings = [];
  const marked = [];
  const wanted = Math.round(rows * invalidShare);
  const invalidIndexes = chooseInvalid(rng, rows, wanted);

  for (let index = 0; index < rows; index += 1) {
    const booking = makeBooking(rng, index);
    if (invalidIndexes.has(index)) {
      const { booking: broken, rules } = breakOne(rng, booking, index);
      bookings.push(broken);
      marked.push({ index, rule: rules[0], rules });
    } else {
      bookings.push(booking);
    }
  }

  return {
    meta: { seed, rows, invalidRequested: invalidShare, invalidActual: marked.length },
    bookings,
    marked,
  };
}
