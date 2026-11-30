import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { silenceConsole } from '../../helpers/stubs';
import jsonResponse from '../../../src/interfaces/http/middlewares/jsonResponse';
import { errorHandler, notFoundHandler } from '../../../src/interfaces/http/middlewares/errorHandle';
import { deviceInfoMiddleware } from '../../../src/interfaces/http/middlewares/deviceInfo';
import { authorizeRoles, onlyAdmin } from '../../../src/interfaces/http/middlewares/authorizeRoles';
import { validateRequest } from '../../../src/interfaces/http/middlewares/validateRequest';
import requestTiming, { msSinceRequestStart } from '../../../src/interfaces/http/middlewares/requestTiming';

silenceConsole();

function rawRes() {
  const r: any = { statusCode: 0, body: undefined };
  r.status = (c: number) => ((r.statusCode = c), r);
  r.json = (b: unknown) => ((r.body = b), r);
  return r;
}

function wired(headers: Record<string, string> = {}) {
  const res = rawRes();
  const req: any = { headers, t: (k: string) => `t:${k}` };
  let nexted = 0;
  jsonResponse(req, res, () => nexted++);
  assert.equal(nexted, 1);
  return { req, res };
}

test('jsonResponse.success: 200 default, custom status, pagination under custom key', () => {
  let { res } = wired();
  res.success({ a: 1 });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { status: 'success', data: { a: 1 } });

  ({ res } = wired());
  res.success([], { statusCode: 201, pagination: { page: 2 } });
  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.body, { status: 'success', data: [], pagination: { page: 2 } });

  ({ res } = wired());
  res.success([], { pagination: { page: 1 }, paginationKey: 'meta' });
  assert.deepEqual(res.body.meta, { page: 1 });
});

test('jsonResponse.fail: status code follows the option flag', () => {
  const cases: Array<[Record<string, unknown> | undefined, number]> = [
    [undefined, 400],
    [{ isValidationError: true }, 422],
    [{ isNotFoundError: true }, 404],
    [{ isUnauthorizedError: true }, 401],
    [{ isForbiddenError: true }, 403],
    [{ isRateLimitError: true }, 429],
    [{ statusCode: 409 }, 409],
    [{}, 400],
  ];
  for (const [opt, code] of cases) {
    const { res } = wired();
    res.fail('nope', opt);
    assert.equal(res.statusCode, code);
    assert.deepEqual(res.body, { status: 'fail', data: 'nope' });
  }
});

test('jsonResponse.error: 500 by default, Error message unwrapped, custom status', () => {
  let { res } = wired();
  res.error(new Error('kaboom'));
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { status: 'error', message: 'kaboom' });

  ({ res } = wired());
  res.error('plain text', { statusCode: 503 });
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.message, 'plain text');
});

test('errorHandler: uses error status, hides details outside development', () => {
  const prev = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const res = rawRes();
    const err: any = new Error('secret');
    err.statusCode = 404;
    err.status = 'fail';
    errorHandler(err, { headers: {}, t: (k: string) => k } as any, res, () => {});
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.status, 'fail');
    assert.equal(res.body.error, 'Something went wrong');
    assert.equal(res.body.stack, undefined);
    assert.equal(res.body.message, 'common.server-error');

    const res2 = rawRes();
    errorHandler(new Error('x'), { headers: {}, t: (k: string) => k } as any, res2, () => {});
    assert.equal(res2.statusCode, 500);
    process.env.NODE_ENV = 'development';
    const res3 = rawRes();
    errorHandler(new Error('detail'), { headers: {}, t: (k: string) => k } as any, res3, () => {});
    assert.equal(res3.body.error, 'detail');
    assert.ok(typeof res3.body.stack === 'string');
  } finally {
    process.env.NODE_ENV = prev;
  }
});

test('notFoundHandler forwards a 404 error naming the URL', () => {
  let got: any;
  notFoundHandler({ originalUrl: '/api/missing' } as any, rawRes(), (e?: any) => (got = e));
  assert.equal(got.statusCode, 404);
  assert.equal(got.status, 'fail');
  assert.equal(got.message, 'Not found - /api/missing');
});

test('deviceInfoMiddleware: parses header, falls back on bad JSON and on missing header', () => {
  const run = (headers: Record<string, string>) => {
    const req: any = { headers };
    let n = 0;
    deviceInfoMiddleware(req, rawRes(), () => n++);
    assert.equal(n, 1);
    return req.deviceInfo;
  };
  assert.deepEqual(run({ 'x-device-info': '{"deviceType":"tablet","os":"android"}' }), {
    deviceType: 'tablet',
    os: 'android',
  });
  assert.deepEqual(run({ 'x-device-info': '{oops', 'user-agent': 'UA' }), { userAgent: 'UA', deviceType: 'web' });
  assert.deepEqual(run({ 'device-type': 'mobile', 'user-agent': 'UA' }), { deviceType: 'mobile', userAgent: 'UA' });
  assert.deepEqual(run({}), { deviceType: 'web', userAgent: undefined });
});

test('authorizeRoles: 401 without user, 403 when allowed list matches nothing, next otherwise', () => {
  const calls: string[] = [];
  const res: any = {
    fail: (m: string, o: any) => calls.push(`fail:${m}:${Object.keys(o)[0]}`),
  };
  const mw = authorizeRoles(onlyAdmin);
  mw({} as any, res, () => calls.push('next'));
  assert.deepEqual(calls.splice(0), ['fail:Unauthorized: No user found:isUnauthorizedError']);
  mw({ user: { id: 1 } } as any, res, () => calls.push('next'));
  assert.deepEqual(calls.splice(0), ['next']);
  authorizeRoles([])({ user: { id: 1 } } as any, res, () => calls.push('next'));
  assert.deepEqual(calls.splice(0), ['fail:Forbidden: Access denied:isForbiddenError']);
});

test('validateRequest: valid payload replaces body and calls next; invalid gives 422 with issues', () => {
  const schema = z.object({
    body: z.object({ name: z.string().min(1), qty: z.coerce.number() }),
    query: z.any().optional(),
    params: z.any().optional(),
  });
  const mw = validateRequest(schema as any);

  const req: any = { body: { name: 'a', qty: '5' }, query: {}, params: {} };
  const events: string[] = [];
  const res: any = { fail: (d: any, o: any) => events.push(JSON.stringify([d, o])), error: () => events.push('error') };
  mw(req, res, () => events.push('next'));
  assert.deepEqual(events, ['next']);
  assert.deepEqual(req.body, { name: 'a', qty: 5 });

  events.length = 0;
  mw({ body: { name: '' }, query: {}, params: {} } as any, res, () => events.push('next'));
  assert.equal(events.length, 1);
  const [issues, opt] = JSON.parse(events[0]);
  assert.deepEqual(opt, { isValidationError: true });
  assert.ok(Array.isArray(issues) && issues.length >= 1);
});

test('validateRequest: schema that throws is reported through res.error', () => {
  const boom: any = { safeParse: () => { throw new Error('schema broke'); } };
  const seen: unknown[] = [];
  validateRequest(boom)({ body: {} } as any, { error: (e: unknown) => seen.push(e) } as any, () => seen.push('next'));
  assert.equal((seen[0] as Error).message, 'schema broke');
  const seen2: unknown[] = [];
  const boom2: any = { safeParse: () => { throw 'str'; } };
  validateRequest(boom2)({ body: {}, t: (k: string) => k } as any, { error: (e: unknown) => seen2.push(e) } as any, () => {});
  assert.deepEqual(seen2, ['common.server-error']);
});

test('requestTiming: no-op unless PERF_LOG=1; with it, logs on finish and records start', () => {
  const prev = process.env.PERF_LOG;
  try {
    delete process.env.PERF_LOG;
    let n = 0;
    const req0: any = {};
    requestTiming(req0, { on: () => assert.fail('must not subscribe') } as any, () => n++);
    assert.equal(n, 1);
    assert.equal(msSinceRequestStart(req0), undefined);

    process.env.PERF_LOG = '1';
    const handlers: Record<string, () => void> = {};
    const lines: string[] = [];
    const orig = console.log;
    console.log = (l: string) => lines.push(l);
    const req: any = { method: 'GET', originalUrl: '/x' };
    const res: any = { statusCode: 200, writableEnded: true, on: (e: string, f: () => void) => (handlers[e] = f) };
    requestTiming(req, res, () => n++);
    assert.ok((msSinceRequestStart(req) as number) >= 0);
    handlers.finish();
    res.writableEnded = false;
    handlers.close();
    console.log = orig;
    assert.match(lines[0], /^\[perf\]\[http\] GET \/x 200 [\d.]+ms$/);
    assert.match(lines[1], /ABORTED GET \/x/);
  } finally {
    if (prev === undefined) delete process.env.PERF_LOG; else process.env.PERF_LOG = prev;
  }
});
