import { solarQuoteConcept } from './solar-quote-concept.mjs';

export function planInventoryBackup(summary, selectedIndices, duration) {
  if (summary.status !== 'PLANNING_ONLY') return { error: 'Calculate valid appliance totals first.' };
  const selected = new Set(selectedIndices);
  if (!selected.size || [...selected].some(index => !Number.isInteger(index) || !summary.items[index])) {
    return { error: 'Select the appliance groups that will run together.' };
  }

  const hours = Number(duration);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 168) {
    return { error: 'Enter an outage duration greater than zero and up to 168 hours.' };
  }

  const loadWatts = [...selected].reduce((total, index) => total + summary.items[index].connectedWatts, 0);
  // Reuse the capacity calculator's input and arithmetic checks.
  const concept = solarQuoteConcept({
    scope: 'backup', voltage: 25.6, usableFraction: 1, efficiency: 1, loadWatts, hours,
  });
  if (concept.status !== 'PLANNING_ONLY') {
    return { error: 'The selected load and duration must give a positive energy estimate within calculator limits (up to 100,000 W).' };
  }

  return { loadWatts, hours, outageWh: concept.deliveredAcWh };
}
