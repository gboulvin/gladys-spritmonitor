// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration: SDK wiring only. The work
// lives in src/ (API driver, vehicle tracker, scene actions, widget).
//
// The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN and
// GLADYS_INTEGRATION_SELECTOR from the environment: `new GladysIntegration()`
// is enough. Handlers are registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { isConfigured, normalizeConfig } from './src/config.js';
import { createTracker } from './src/devices/index.js';
import { fetchVehicles } from './src/spritmonitor.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const tracker = createTracker(gladys);

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// --- Discovery: Gladys asks for the list of devices --------------------------
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the vehicles of the account');
  await gladys.publishDiscoveredDevices(await tracker.scan(config));
  refreshWidgets(gladys);
});

// --- Polling: Gladys polls the created vehicles once a minute ----------------
gladys.onPoll(async () => {
  if (await tracker.poll(config)) {
    refreshWidgets(gladys);
  }
});

// --- Manifest action: "Test the connection" button ---------------------------
gladys.onAction('test_connection', async () => {
  if (!isConfigured(config)) {
    throw new Error('Fill in the token and the Application-Id, then save.');
  }
  const vehicles = await fetchVehicles(config);
  return {
    en: `Connection OK: ${vehicles.length} vehicle(s) found.`,
    fr: `Connexion OK : ${vehicles.length} véhicule(s) trouvé(s).`,
    de: `Verbindung OK: ${vehicles.length} Fahrzeug(e) gefunden.`,
    es: `Conexión OK: ${vehicles.length} vehículo(s) encontrado(s).`,
  };
});

// --- Scene actions ----------------------------------------------------------
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, () => handler(gladys, { config, tracker }));
}

// --- Dashboard widgets -------------------------------------------------------
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, tracker }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config, tracker }),
    );
  }
}

// --- Configuration updated by the user ---------------------------------------
gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await syncAccount();
});

// --- Connection lifecycle ----------------------------------------------------
gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await syncAccount();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, siehe Protokolle der Integration.',
        es: 'La inicialización falló, consulte los registros de la integración.',
      })
      .catch(() => {});
  }
});

// Read the account and report the application-level status shown in the
// Configuration screen. Never throws: a wrong token is a status, not a crash.
async function syncAccount() {
  if (!isConfigured(config)) {
    await gladys.setConnectionStatus(false, {
      en: 'Fill in the Spritmonitor token and Application-Id.',
      fr: "Renseignez le jeton et l'Application-Id Spritmonitor.",
      de: 'Spritmonitor-Token und Application-Id eintragen.',
      es: 'Indique el token y el Application-Id de Spritmonitor.',
    });
    return;
  }
  try {
    await gladys.publishDiscoveredDevices(await tracker.scan(config));
    // Record the totals without firing triggers: nothing happened yet.
    await tracker.refresh(config, { announce: false });
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Spritmonitor read failed', err.message);
    await gladys.setConnectionStatus(false, {
      en: 'Spritmonitor unreachable or credentials refused.',
      fr: 'Spritmonitor injoignable ou identifiants refusés.',
      de: 'Spritmonitor nicht erreichbar oder Zugangsdaten abgelehnt.',
      es: 'Spritmonitor inaccesible o credenciales rechazadas.',
    });
  }
}

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Spritmonitor integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
