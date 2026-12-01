export const SOCIAL_DURATION_DAYS = Object.freeze([1,3,5,7,9,11,13,15,17,19,21,23,25,27,29]);
export const SOCIAL_DAY_MS = 86400000;

export function socialDurationEnd(startAt, days) {
  if (!startAt || !SOCIAL_DURATION_DAYS.includes(days)) return null;
  const end = new Date(Date.parse(startAt) + days * SOCIAL_DAY_MS);
  return Number.isFinite(end.getTime()) ? end.toISOString() : null;
}
