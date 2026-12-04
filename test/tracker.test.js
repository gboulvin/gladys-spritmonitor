import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { FUELING_RECORDED_TRIGGER, createTracker } from '../src/devices/index.js';
import { normalizeConfig } from '../src/config.js';
import { CONFIG, VEHICLES, fakeFetcher } from './helpers.js';

const config = normalizeConfig(CONFIG);

test('Gladys accepts the discovery payload, one device per vehicle', async () => {
  const gladys = createFakeGladys();
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES));
  await gladys.publishDiscoveredDevices(await tracker.scan(config));
  assert.equal(gladys.fake.discoveredDevices.length, VEHICLES.length);
});

test('every feature carries the columns Gladys needs to create it', async () => {
  const gladys = createFakeGladys();
  const devices = await createTracker(gladys, fakeFetcher(VEHICLES)).scan(config);
  for (const device of devices) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), `${where}: range`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
    }
  }
});

test('the external id is built from the Spritmonitor vehicle id', async () => {
  const gladys = createFakeGladys();
  const [device] = await createTracker(gladys, fakeFetcher(VEHICLES)).scan(config);
  assert.equal(device.external_id, gladys.externalIds('vehicle', '11').device);
});

test('scan without credentials publishes nothing and refresh refuses', async () => {
  const gladys = createFakeGladys();
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES));
  assert.deepEqual(await tracker.scan(normalizeConfig()), []);
  await assert.rejects(tracker.refresh(normalizeConfig()), /not configured/);
});

test('refresh publishes only the values the API returned', async () => {
  const gladys = createFakeGladys();
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES));
  assert.equal(await tracker.refresh(config), 2);
  // 3 values for the first vehicle, 1 (distance) for the second.
  assert.equal(gladys.fake.states.length, 4);
});

test('a fuel total that grows fires fueling_recorded, the first read does not', async () => {
  const gladys = createFakeGladys();
  const grown = [{ ...VEHICLES[0], fuel: 700.5 }, VEHICLES[1]];
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES, grown, grown));
  await tracker.refresh(config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first read: nothing happened');
  await tracker.refresh(config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, FUELING_RECORDED_TRIGGER);
  assert.equal(data.quantity_added, 50.5);
  assert.equal(data.device, gladys.externalIds('vehicle', '11').device);
  await tracker.refresh(config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'unchanged total: no new event');
});

test('refresh with announce:false records the totals without firing', async () => {
  const gladys = createFakeGladys();
  const grown = [{ ...VEHICLES[0], fuel: 700 }, VEHICLES[1]];
  const tracker = createTracker(gladys, fakeFetcher(VEHICLES, grown, grown));
  await tracker.refresh(config);
  await tracker.refresh(config, { announce: false });
  await tracker.refresh(config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('poll reads once per interval and skips the other polls', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  let reads = 0;
  const tracker = createTracker(gladys, async () => {
    reads += 1;
    return VEHICLES;
  });
  assert.equal(await tracker.poll(config), true);
  assert.equal(await tracker.poll(config), false, 'second device of the same round');
  t.mock.timers.tick(config.poll_frequency * 1000);
  assert.equal(await tracker.poll(config), true);
  assert.equal(reads, 2);
  assert.equal(await tracker.poll(normalizeConfig()), false, 'not configured');
});
