// -----------------------------------------------------------------------------
// Dashboard widget: the vehicles of the Spritmonitor account at a glance.
// The content is DECLARATIVE (text, status rows, buttons): the core renders it
// with its own theme and translations. See the SDK README, "dashboard widgets".
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'widgets' });

export const VEHICLES_OVERVIEW_WIDGET = 'vehicles_overview';
export const REFRESH_ACTION = 'refresh';

// A status component holds 10 rows at most.
const MAX_VEHICLES = 10;

const format = (value, digits = 1) =>
  value === null ? '-' : String(Math.round(value * 10 ** digits) / 10 ** digits);

function summary(vehicle) {
  return `${format(vehicle.consumption)} · ${format(vehicle.distance, 0)} km`;
}

export const WIDGETS = {
  [VEHICLES_OVERVIEW_WIDGET]: {
    async get(gladys, { tracker }) {
      logger.debug(`onWidgetGet <- ${VEHICLES_OVERVIEW_WIDGET}`);
      const vehicles = tracker.vehicles.slice(0, MAX_VEHICLES);
      const components = [];
      if (vehicles.length === 0) {
        components.push({
          type: 'text',
          text: {
            en: 'No vehicle yet: set up the integration, then refresh.',
            fr: "Aucun véhicule : configurez l'intégration, puis actualisez.",
            de: 'Noch kein Fahrzeug: Integration einrichten, dann aktualisieren.',
            es: 'Aún no hay vehículos: configure la integración y actualice.',
          },
        });
      } else {
        components.push({
          type: 'status',
          items: vehicles.map((vehicle) => ({
            // The label is capped at 40 characters.
            label: vehicle.name.slice(0, 40),
            icon: 'truck',
            value: summary(vehicle),
            color: WIDGET_COLORS.NEUTRAL,
          })),
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION },
      });
      return { ttl_seconds: 600, components };
    },

    async action(gladys, { actionKey, config, tracker }) {
      logger.info(`onWidgetAction <- ${VEHICLES_OVERVIEW_WIDGET}.${actionKey}`);
      if (actionKey === REFRESH_ACTION) {
        // No trigger fired from a received action (see src/scenes.js).
        const count = await tracker.refresh(config, { announce: false });
        return {
          en: `${count} vehicle(s) refreshed.`,
          fr: `${count} véhicule(s) actualisé(s).`,
          de: `${count} Fahrzeug(e) aktualisiert.`,
          es: `${count} vehículo(s) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
