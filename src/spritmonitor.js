// -----------------------------------------------------------------------------
// Driver of the Spritmonitor.de REST API (https://api.spritmonitor.de/v1).
//
// Authentication: a personal Bearer token (Spritmonitor account, "password"
// page) plus the Application-Id of the app token requested from Spritmonitor.
// Node provides `fetch` natively: no dependency needed.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'spritmonitor' });

export const API_URL = 'https://api.spritmonitor.de/v1';

// The API may omit or blank a field: only a real finite number is kept.
function toNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/**
 * Turn one raw vehicle of `vehicles.json` into the shape the integration uses.
 * @returns {{ id: string, name: string, consumption: number|null, distance: number|null, fuel: number|null }}
 */
export function parseVehicle(raw) {
  const label = [raw.make, raw.model].filter(Boolean).join(' ').trim();
  return {
    id: String(raw.id),
    // The licence plate tells apart two vehicles of the same model.
    name: [label, raw.sign].filter(Boolean).join(' - ') || `Vehicle ${raw.id}`,
    consumption: toNumber(raw.consumption),
    distance: toNumber(raw.tripsum),
    fuel: toNumber(raw.quantitysum),
  };
}

/**
 * Fetch the vehicles of the account, with their running totals.
 * Never logs the credentials.
 * @param {{ bearer_token: string, app_id: string }} config
 */
export async function fetchVehicles({ bearer_token: token, app_id: appId }) {
  const response = await fetch(`${API_URL}/vehicles.json`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Application-Id': appId,
      Accept: 'application/json',
      'User-Agent': 'Gladys Assistant Spritmonitor integration',
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 401 || response.status === 403) {
    throw new Error(
      'Spritmonitor refused the credentials (check the token and the Application-Id)',
    );
  }
  if (!response.ok) {
    throw new Error(`Spritmonitor HTTP ${response.status}`);
  }
  const body = await response.json();
  if (!Array.isArray(body)) {
    throw new Error('Unexpected Spritmonitor answer (a vehicle list was expected)');
  }
  logger.debug(`Spritmonitor returned ${body.length} vehicle(s)`);
  return body.filter((raw) => raw && raw.id !== undefined).map(parseVehicle);
}
