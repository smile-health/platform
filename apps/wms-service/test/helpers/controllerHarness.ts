// Test helper: fake express req/res and use-case stubbing for controller tests.
import { mock } from 'node:test';

export type Ev = { k: 'success' | 'fail' | 'error'; args: unknown[] };

const anyKey = (base: Record<string, unknown>, fallback: string) =>
  new Proxy(base, { get: (t, p: string) => (p in t ? t[p] : typeof p === 'string' ? fallback : undefined) });

export function makeReq(over: Record<string, unknown> = {}): any {
  return {
    query: anyKey({}, '1'),
    params: anyKey({}, '1'),
    body: {},
    headers: { 'accept-language': 'en', authorization: 'Bearer tok' },
    user: { id: 1, user_uuid: 'uuid-1', role: { id: 1, type: 'ADMIN' }, entity: { id: 1, type: 'HF' } },
    t: (k: string) => `t:${k}`,
    ...over,
  };
}

export function makeRes(): any {
  const events: Ev[] = [];
  const res: any = { events, statusCode: 200 };
  res.success = (...args: unknown[]) => events.push({ k: 'success', args });
  res.fail = (...args: unknown[]) => events.push({ k: 'fail', args });
  res.error = (...args: unknown[]) => events.push({ k: 'error', args });
  res.status = (c: number) => ((res.statusCode = c), res);
  res.json = (b: unknown) => ((res.body = b), res);
  res.setHeader = () => res;
  res.send = () => res;
  return res;
}

export const tick = () => new Promise((r) => setImmediate(r));

/** Replaces every execute* method on the use-case prototypes. */
export function stubUseCases(classes: any[], mode: 'ok' | 'reject', value?: unknown): void {
  for (const c of classes) {
    for (const name of Object.getOwnPropertyNames(c.prototype)) {
      if (!name.startsWith('execute')) continue;
      mock.method(c.prototype, name, async () => {
        if (mode === 'reject') throw value;
        return { id: 'x', data: [], pagination: { page: 1 }, items: [] };
      });
    }
  }
}
