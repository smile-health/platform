// Test helper: records calls on hand-written fakes and silences use-case console noise.
export type Call = { method: string; args: unknown[] };

export function silenceConsole(): void {
  console.log = () => {};
  console.error = () => {};
  console.warn = () => {};
  console.info = () => {};
}

/**
 * Builds a fake dependency. Methods in `impl` are used as-is; any other method
 * resolves to undefined. Every call is recorded in `calls`.
 */
export function fake<T = any>(impl: Record<string, (...a: any[]) => any> = {}): T & { calls: Call[] } {
  const calls: Call[] = [];
  const target: Record<string, unknown> = { calls };
  return new Proxy(target, {
    get(t, prop: string) {
      if (prop in t) return t[prop];
      if (prop === 'then') return undefined;
      return (...args: unknown[]) => {
        calls.push({ method: prop, args });
        return impl[prop] ? impl[prop](...args) : undefined;
      };
    },
  }) as any;
}

export const callsOf = (f: { calls: Call[] }, method: string) => f.calls.filter((c) => c.method === method);

export async function rejects(p: Promise<unknown>, message?: string | RegExp): Promise<Error> {
  try {
    await p;
  } catch (e) {
    const err = e as Error;
    if (message !== undefined) {
      const ok = typeof message === 'string' ? err.message.includes(message) : message.test(err.message);
      if (!ok) throw new Error(`Unexpected error message: ${err.message}`);
    }
    return err;
  }
  throw new Error('Expected promise to reject');
}
