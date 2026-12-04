// Shared fixtures: a fake Spritmonitor account, no network.
export const CONFIG = { bearer_token: 'token', app_id: 'app' };

export const VEHICLES = [
  { id: '11', name: 'Peugeot 208 - AB-123-CD', consumption: 5.4, distance: 12000, fuel: 650 },
  { id: '12', name: 'Renault Zoe', consumption: null, distance: 800, fuel: null },
];

// Builds a fetcher resolving the successive lists given (the last one repeats).
export function fakeFetcher(...lists) {
  let call = 0;
  return async () => lists[Math.min(call++, lists.length - 1)];
}
