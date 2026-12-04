// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the object
// received from the SDK, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  // Seconds between two reads of the Spritmonitor account. The data changes
  // when the user records a fueling, so an hourly read is plenty and spares
  // the API (Gladys polls once a minute: slower intervals skip polls).
  poll_frequency: 3600,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    bearer_token: String(raw.bearer_token ?? '').trim(),
    app_id: String(raw.app_id ?? '').trim(),
    // Forms may send strings; an unusable value falls back to the default.
    poll_frequency:
      Number.isFinite(frequency) && frequency > 0 ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}

/** True when both credentials are filled in. */
export function isConfigured(config) {
  return config.bearer_token !== '' && config.app_id !== '';
}
