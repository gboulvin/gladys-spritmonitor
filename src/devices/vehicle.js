// -----------------------------------------------------------------------------
// Device type: VEHICLE
// One device per vehicle of the Spritmonitor account, read-only sensors
// refreshed by polling. The platform id is the Spritmonitor vehicle id (never
// the name or the plate, which the user can edit): external ids are forever.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'vehicle';

// Feature keys, kept in one place so discovery and states always agree.
export const FEATURE = {
  CONSUMPTION: 'consumption',
  DISTANCE: 'distance',
  FUEL: 'fuel',
};

/** Discovery payload of one vehicle. */
export function buildDevice(gladys, vehicle) {
  const ids = gladys.externalIds(DEVICE_TYPE, vehicle.id);
  return {
    name: vehicle.name,
    external_id: ids.device,
    // Gladys polls once a minute at most; the user's interval is applied by
    // the tracker, which skips the polls in between.
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        // The unit (l/100 km, mpg...) follows the Spritmonitor account
        // settings: no unit is declared.
        name: 'Average consumption',
        external_id: ids.feature(FEATURE.CONSUMPTION),
        category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Distance driven',
        external_id: ids.feature(FEATURE.DISTANCE),
        category: DEVICE_FEATURE_CATEGORIES.DISTANCE_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.KM,
        min: 0,
        max: 10_000_000,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Fuel bought',
        external_id: ids.feature(FEATURE.FUEL),
        category: DEVICE_FEATURE_CATEGORIES.VOLUME_SENSOR,
        type: DEVICE_FEATURE_TYPES.VOLUME_SENSOR.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.LITER,
        min: 0,
        max: 10_000_000,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/** States to publish for one vehicle: only the values the API returned. */
export function buildStates(gladys, vehicle) {
  const ids = gladys.externalIds(DEVICE_TYPE, vehicle.id);
  return [
    [FEATURE.CONSUMPTION, vehicle.consumption],
    [FEATURE.DISTANCE, vehicle.distance],
    [FEATURE.FUEL, vehicle.fuel],
  ]
    .filter(([, state]) => state !== null)
    .map(([key, state]) => ({ device_feature_external_id: ids.feature(key), state }));
}
