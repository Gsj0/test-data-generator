import { RULES, RULE_NAMES } from './schema.mjs';

// Returns the names of the rules this booking breaks. Empty array means it is valid.
export function violations(booking) {
  return RULE_NAMES.filter((name) => !RULES[name](booking));
}
