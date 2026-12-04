import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, isConfigured, normalizeConfig } from '../src/config.js';

test('normalizeConfig applies the defaults and trims the credentials', () => {
  const config = normalizeConfig({ bearer_token: ' abc ', app_id: ' id ' });
  assert.equal(config.bearer_token, 'abc');
  assert.equal(config.app_id, 'id');
  assert.equal(config.poll_frequency, DEFAULT_CONFIG.poll_frequency);
});

test('normalizeConfig coerces the poll frequency and rejects garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: '600' }).poll_frequency, 600);
  assert.equal(normalizeConfig({ poll_frequency: 'x' }).poll_frequency, 3600);
});

test('isConfigured needs both credentials', () => {
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(isConfigured(normalizeConfig({ bearer_token: 'a' })), false);
  assert.equal(isConfigured(normalizeConfig({ bearer_token: 'a', app_id: 'b' })), true);
});
