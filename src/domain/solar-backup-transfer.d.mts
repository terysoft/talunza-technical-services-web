import type { ApplianceSummary } from './appliance-load.mjs';

export type BackupTransfer = { loadWatts: number; hours: number; outageWh: number };
export function planInventoryBackup(
  summary: ApplianceSummary, selectedIndices: number[], duration: string,
): BackupTransfer | { error: string };
