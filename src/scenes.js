// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions` field and handled here by the same `key`; index.js
// registers each one with `gladys.onSceneAction`.
//
// The `fueling_recorded` TRIGGER is fired by the tracker (src/devices/index.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Throwing fails THIS action only: the scene logs it and continues.
  async refresh_vehicles(gladys, { config, tracker }) {
    logger.info('Scene action refresh_vehicles');
    // announce: false, see tracker.refresh
    const vehicles = await tracker.refresh(config, { announce: false });
    return { vehicles };
  },
};
