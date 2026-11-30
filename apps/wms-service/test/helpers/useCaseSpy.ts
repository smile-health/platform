// Test helper: replace a use case's execute() and record the arguments it was called with.
import { mock } from 'node:test';

export function spyExecute(cls: any, impl: (...a: any[]) => unknown = () => ({})) {
  const calls: any[][] = [];
  mock.method(cls.prototype, 'execute', async (...a: any[]) => {
    calls.push(a);
    const v = impl(...a);
    if (v instanceof Error) throw v;
    return v;
  });
  return calls;
}

/** Plain req (query/params are real objects, so absent keys stay undefined). */
export function plainReq(over: Record<string, unknown> = {}): any {
  return {
    query: {},
    params: {},
    body: {},
    headers: { 'accept-language': 'en', authorization: 'Bearer tok' },
    user: { id: 1, user_uuid: 'uuid-1', entity: { id: 7 } },
    t: (k: string, o?: unknown) => (o ? `t:${k}:${JSON.stringify(o)}` : `t:${k}`),
    ...over,
  };
}
