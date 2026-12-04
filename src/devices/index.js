// -----------------------------------------------------------------------------
// Vehicle tracker: reads the Spritmonitor account, publishes the discovered
// devices and the states, and fires the `fueling_recorded` scene trigger.
//
// One tracker is created by index.js; the fetcher is injectable so the tests
// never touch the network.
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { fetchVehicles } from '../spritmonitor.js';
import { isConfigured } from '../config.js';
import { DEVICE_TYPE, buildDevice, buildStates } from './vehicle.js';

const logger = createLogger({ name: 'tracker' });

export const FUELING_RECORDED_TRIGGER = 'fueling_recorded';

// Every scene trigger key the code fires: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = [FUELING_RECORDED_TRIGGER];

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 3600 s interval does not slip to 3660 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

// A fueling raises the total of fuel bought; ignore float noise.
const FUEL_EPSILON = 0.001;

export function createTracker(gladys, fetcher = fetchVehicles) {
  let vehicles = [];
  let lastRead;
  const knownFuel = new Map();

  async function fireFuelings(previous) {
    for (const vehicle of vehicles) {
      const before = previous.get(vehicle.id);
      if (before === undefined || vehicle.fuel === null || vehicle.fuel - before <= FUEL_EPSILON) {
        continue;
      }
      try {
        // Only keys declared in the trigger `fields` / `variables` are kept
        // by the core. `device` is the external_id a `"source": "devices"`
        // filter stores.
        await gladys.publishSceneEvent(FUELING_RECORDED_TRIGGER, {
          device: gladys.externalIds(DEVICE_TYPE, vehicle.id).device,
          vehicle: vehicle.name,
          quantity_added: Math.round((vehicle.fuel - before) * 100) / 100,
          consumption: vehicle.consumption ?? 0,
        });
      } catch (err) {
        logger.error('Fueling event publication failed', err);
      }
    }
  }

  return {
    /** Vehicles of the last read (name, totals). */
    get vehicles() {
      return vehicles;
    },

    /** Discovery payload: one device per vehicle of the account. */
    async scan(config) {
      if (!isConfigured(config)) {
        return [];
      }
      vehicles = await fetcher(config);
      return vehicles.map((vehicle) => buildDevice(gladys, vehicle));
    },

    /**
     * Read the account and publish the states. `announce: false` records the
     * new totals without firing the triggers (a scene action must never fire
     * a scene event as a consequence: the scene would loop).
     * @returns {Promise<number>} the number of vehicles read
     */
    async refresh(config, { announce = true } = {}) {
      if (!isConfigured(config)) {
        throw new Error('Spritmonitor is not configured (token and Application-Id missing)');
      }
      vehicles = await fetcher(config);
      lastRead = Date.now();
      const previous = new Map(knownFuel);
      for (const vehicle of vehicles) {
        if (vehicle.fuel !== null) {
          knownFuel.set(vehicle.id, vehicle.fuel);
        }
      }
      const states = vehicles.flatMap((vehicle) => buildStates(gladys, vehicle));
      if (states.length > 0) {
        await gladys.publishStates(states);
      }
      if (announce) {
        await fireFuelings(previous);
      }
      return vehicles.length;
    },

    /**
     * `onPoll` dispatcher. All the vehicles come from one request, so the
     * first poll of a round reads them all and the others are skipped.
     * Resolves `true` when the account was read.
     */
    async poll(config) {
      if (!isConfigured(config)) {
        return false;
      }
      if (
        lastRead !== undefined &&
        Date.now() - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
      ) {
        return false;
      }
      await this.refresh(config);
      return true;
    },
  };
}
