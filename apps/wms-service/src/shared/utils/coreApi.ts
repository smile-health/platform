// SMILE Health: validate tokens against apps/core over the internal network
// (CORE_API_URL, e.g. the in-cluster core service), the same way
// apps/warehouse-service does: CORE_API_URL + /account/profile and
// CORE_API_URL + /entities/:id. When CORE_API_URL is not set, fall back to the
// on-prem behaviour (SMILE_BE_URL + ENDPOINT_VALIDATION_TOKEN, /core/entities/:id).
export function resolveCoreEndpoints(): { profileUrl: string; entityUrl: (id: number | string) => string } {
  const coreApiUrl = process.env.CORE_API_URL?.replace(/\/+$/, '');
  if (coreApiUrl) {
    return {
      profileUrl: `${coreApiUrl}/account/profile`,
      entityUrl: (id) => `${coreApiUrl}/entities/${id}`,
    };
  }
  if (!process.env.SMILE_BE_URL || !process.env.ENDPOINT_VALIDATION_TOKEN) {
    throw new Error(
      'CORE_API_URL (or SMILE_BE_URL + ENDPOINT_VALIDATION_TOKEN) environment variable is not set',
    );
  }
  const smileBeUrl = process.env.SMILE_BE_URL;
  return {
    profileUrl: smileBeUrl + process.env.ENDPOINT_VALIDATION_TOKEN,
    entityUrl: (id) => `${smileBeUrl}/core/entities/${id}`,
  };
}

export function coreEntityUrl(id: number | string): string {
  return resolveCoreEndpoints().entityUrl(id);
}

const trimSlash = (url: string) => url.replace(/\/+$/, '');

// SMILE Health: build a URL for a SMILE gateway path ("/core/...", "/auth/...",
// "/wms/...") without going through the public gateway. Each prefix maps to
// the in-cluster service the gateway would route to, with the same rewrite
// the gateway applies (/core/x -> core /x, /auth/x -> auth /x,
// /wms/x -> this service /api/v1/x). When no internal URL is configured for a
// prefix, fall back to SMILE_BE_URL + path (on-prem behaviour).
export function smileApiUrl(path: string): string {
  const internal: Array<[string, string | undefined]> = [
    ['/core/', process.env.CORE_API_URL],
    ['/auth/', process.env.AUTH_URL],
    // Only default to calling ourselves in SMILE Health mode (CORE_API_URL set).
    [
      '/wms/',
      process.env.WMS_SELF_URL ||
        (process.env.CORE_API_URL ? `http://127.0.0.1:${process.env.PORT || 3000}/api/v1` : undefined),
    ],
  ];
  for (const [prefix, base] of internal) {
    if (path.startsWith(prefix) && base) {
      return `${trimSlash(base)}/${path.slice(prefix.length)}`;
    }
  }
  const smileBeUrl = process.env.SMILE_BE_URL;
  if (!smileBeUrl) {
    throw new Error('Environment variable for SMILE backend URL is not set');
  }
  return `${trimSlash(smileBeUrl)}${path}`;
}

// Callback "BAST ditolak" ke SMILE (apps/main, route /api/wms/disposal/cancellation).
// Di SMILE Health prefix /wms/ milik service ini sendiri, jadi smileApiUrl tidak
// bisa dipakai; MAIN_API_URL menunjuk ke service main di dalam cluster
// (mis. http://smile-health-main). Tanpa MAIN_API_URL tetap perilaku on-prem.
export function smileDisposalCancellationUrl(): string {
  const mainApiUrl = process.env.MAIN_API_URL;
  if (mainApiUrl) {
    return `${trimSlash(mainApiUrl)}/api/wms/disposal/cancellation`;
  }
  return smileApiUrl('/wms/disposal/cancellation');
}
