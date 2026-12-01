/** Recovered from the 2026-11-18 Energy intake foundation.
 * Public educational arithmetic only; no price authority, authentication,
 * persistence, electrical design approval or customer-identifying data.
 */
const isWatts = v => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 100000;
const isHours = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 24;
export function assessDailyLoads(appliances) {
  if (!Array.isArray(appliances) || appliances.length < 1 || appliances.length > 50)
    throw new RangeError('Provide 1–50 appliance rows');
  let knownWh = 0;
  const missing = [];
  for (const [index, item] of appliances.entries()) {
    if (!item || typeof item !== 'object' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 100)
      throw new RangeError('Invalid appliance quantity');
    if (item.ratedWatts != null && !isWatts(item.ratedWatts)) throw new RangeError('Invalid rated watts');
    if (item.hoursPerDay != null && !isHours(item.hoursPerDay)) throw new RangeError('Invalid operating hours');
    if (item.ratedWatts == null || item.hoursPerDay == null) {
      missing.push({index, fields: [item.ratedWatts == null ? 'ratedWatts' : null, item.hoursPerDay == null ? 'hoursPerDay' : null].filter(Boolean)});
      continue;
    }
    knownWh += item.quantity * item.ratedWatts * item.hoursPerDay;
  }
  return { status: missing.length ? 'INFORMATION_REQUIRED' : 'READY_FOR_TECHNICAL_REVIEW',
    knownDailyWh: Math.round(knownWh * 100) / 100, missing, notASystemRecommendation: true };
}
