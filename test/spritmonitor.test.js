import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { fetchVehicles, parseVehicle } from '../src/spritmonitor.js';
import { CONFIG } from './helpers.js';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('parseVehicle names the vehicle and keeps only real numbers', () => {
  const vehicle = parseVehicle({
    id: 7,
    make: 'Peugeot',
    model: '208',
    sign: 'AB-1',
    consumption: '5.4',
    tripsum: 1000,
    quantitysum: '',
  });
  assert.deepEqual(vehicle, {
    id: '7',
    name: 'Peugeot 208 - AB-1',
    consumption: 5.4,
    distance: 1000,
    fuel: null,
  });
  assert.equal(parseVehicle({ id: 9 }).name, 'Vehicle 9');
});

test('fetchVehicles sends the credentials as headers and parses the list', async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, headers: options.headers };
    return { ok: true, status: 200, json: async () => [{ id: 1, make: 'Seat' }] };
  };
  const vehicles = await fetchVehicles(CONFIG);
  assert.equal(request.url, 'https://api.spritmonitor.de/v1/vehicles.json');
  assert.equal(request.headers.Authorization, 'Bearer token');
  assert.equal(request.headers['Application-Id'], 'app');
  assert.equal(vehicles[0].name, 'Seat');
});

test('fetchVehicles explains refused credentials and bad answers', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 401 });
  await assert.rejects(fetchVehicles(CONFIG), /refused the credentials/);
  globalThis.fetch = async () => ({ ok: false, status: 500 });
  await assert.rejects(fetchVehicles(CONFIG), /HTTP 500/);
  globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({}) });
  await assert.rejects(fetchVehicles(CONFIG), /Unexpected/);
});
