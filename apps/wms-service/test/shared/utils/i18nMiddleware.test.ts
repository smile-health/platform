import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import express from 'express';
import i18nMiddleware from '../../../src/interfaces/http/middlewares/i18n';

let server: http.Server;
let base: string;

before(async () => {
  const app = express();
  app.use(i18nMiddleware);
  app.get('/t', (req, res) => {
    res.json({
      lng: req.language,
      plain: req.t('common.server-error'),
      interpolated: req.t('waste.error.MUST_BE_NUMBER', { data: 'weight' }),
      empty: req.t('region.error.NOT_FOUND'),
      missing: req.t('tidak.ada.key'),
    });
  });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

async function get(acceptLanguage?: string) {
  const res = await fetch(`${base}/t`, { headers: acceptLanguage ? { 'accept-language': acceptLanguage } : {} });
  return (await res.json()) as Record<string, string>;
}

test('i18n membaca Accept-Language en dan menginterpolasi variabel', async () => {
  const body = await get('en');
  assert.equal(body.lng, 'en');
  assert.equal(body.plain, 'Internal Server Error');
  assert.equal(body.interpolated, 'weight must be number');
});

test('i18n membaca Accept-Language id', async () => {
  const body = await get('id');
  assert.equal(body.lng, 'id');
  assert.notEqual(body.plain, 'common.server-error');
  assert.ok(body.interpolated.includes('weight'));
});

test('i18n fallback ke en untuk bahasa tak dikenal dan tanpa header', async () => {
  for (const header of ['fr', undefined]) {
    const body = await get(header);
    assert.equal(body.plain, 'Internal Server Error');
  }
});

test('i18n: key kosong tetap string kosong, key hilang mengembalikan nama key', async () => {
  const body = await get('en');
  assert.equal(body.empty, '');
  assert.equal(body.missing, 'tidak.ada.key');
});
