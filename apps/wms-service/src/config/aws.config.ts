// S3-compatible endpoint. AWS_ENDPOINT wins; otherwise SMILE Health's MinIO vars
// (MINIO_ENDPOINT/MINIO_PORT, same as the other services) build one. Unset means
// public AWS S3 (s3Client turns on path-style addressing only when an endpoint is set).
function resolveEndpoint(): string | undefined {
  if (process.env.AWS_ENDPOINT) return process.env.AWS_ENDPOINT;
  if (process.env.MINIO_ENDPOINT) {
    const ep = process.env.MINIO_ENDPOINT;
    if (ep.includes('://')) return ep;
    const scheme = process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http';
    return `${scheme}://${ep}:${process.env.MINIO_PORT || 9000}`;
  }
  return undefined;
}

export default {
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  AWS_ENDPOINT: resolveEndpoint(),
  S3_BUCKET: process.env.S3_BUCKET,
};
