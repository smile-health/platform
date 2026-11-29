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
