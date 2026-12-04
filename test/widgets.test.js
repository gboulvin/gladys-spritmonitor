import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createTracker } from '../src/devices/index.js';
import { VEHICLES_OVERVIEW_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { CONFIG, VEHICLES, fakeFetcher } from './helpers.js';

const config = normalizeConfig(CONFIG);
const widget = WIDGETS[VEHICLES_OVERVIEW_WIDGET];

async function content(vehicles) {
  const gladys = createFakeGladys();
  const tracker = createTracker(gladys, fakeFetcher(vehicles));
  if (vehicles.length > 0) await tracker.refresh(config);
  return { gladys, tracker, content: await widget.get(gladys, { tracker, config }) };
}

test('the content lists each vehicle and is valid as sent', async () => {
  const { content: result } = await content(VEHICLES);
  assert.deepEqual(validateWidgetContent(result), []);
  const status = result.components.find((c) => c.type === 'status');
  assert.equal(status.items.length, VEHICLES.length);
});

test('the empty state is valid and still offers the refresh button', async () => {
  const { content: result } = await content([]);
  assert.deepEqual(validateWidgetContent(result), []);
  assert.ok(result.components.some((c) => c.type === 'text'));
  assert.ok(result.components.some((c) => c.type === 'button'));
});

test('the refresh button reads the account and answers a short toast', async () => {
  const { gladys, tracker, content: result } = await content(VEHICLES);
  const { action } = result.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: action.key, config, tracker });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang] && message[lang].length <= 200);
  }
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  const { gladys, tracker } = await content(VEHICLES);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', config, tracker }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
