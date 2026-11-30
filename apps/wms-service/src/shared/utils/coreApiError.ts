/** A 4xx/5xx answer from SMILE core, kept so WMS can pass the status through. */
export class CoreApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(`SMILE core responded ${status}`);
    this.name = 'CoreApiError';
  }
}
