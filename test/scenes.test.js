import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { FUELING_RECORDED_TRIGGER, createTracker } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { CONFIG, VEHICLES, fakeFetcher } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig(CONFIG);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('refresh_vehicles reads the account and returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES));
  const outputs = await SCENE_ACTIONS.refresh_vehicles(gladys, { config, tracker });
  assert.deepEqual(outputs, { vehicles: 2 });
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_vehicles').outputs);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key), `output "${key}" is not declared`);
  }
});

test('refresh_vehicles never fires a scene event, and fails when not configured', async () => {
  const gladys = createFakeGladys();
  const grown = [{ ...VEHICLES[0], fuel: 900 }, VEHICLES[1]];
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES, grown));
  await SCENE_ACTIONS.refresh_vehicles(gladys, { config, tracker });
  await SCENE_ACTIONS.refresh_vehicles(gladys, { config, tracker });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await assert.rejects(
    SCENE_ACTIONS.refresh_vehicles(gladys, { config: normalizeConfig(), tracker }),
    /not configured/,
  );
});

test('fueling_recorded data only carries keys the trigger declares', async () => {
  const gladys = createFakeGladys();
  const grown = [{ ...VEHICLES[0], fuel: 700 }, VEHICLES[1]];
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES, grown));
  await tracker.refresh(config);
  await tracker.refresh(config);
  const [{ data }] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((tr) => tr.key === FUELING_RECORDED_TRIGGER);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [key, value] of Object.entries(data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared, the core would drop it`);
    assert.ok(value === null || typeof value !== 'object', `data.${key} must be a primitive`);
  }
});
