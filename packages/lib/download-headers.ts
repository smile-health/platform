/**
 * HTTP header values only accept Latin-1, so a translated file name (Arabic,
 * Russian, ...) makes `headers.set` throw and the download fails.
 */
const needsEncoding = (filename: string) => /[^\x20-\x7E]|%/.test(filename);

/**
 * Value for the custom `Filename` header. Plain ASCII names are sent as is;
 * other names are percent-encoded and decoded again by the web client. A
 * literal "%" is encoded too, so the client always restores the exact name.
 */
export const encodeFilenameHeader = (filename: string): string =>
  needsEncoding(filename) ? encodeURIComponent(filename) : filename;

/**
 * Value for `Content-Disposition`: an ASCII fallback plus, when needed, the
 * real name in the RFC 5987 `filename*` parameter.
 */
export const buildContentDisposition = (filename: string): string => {
  const fallback = filename.replace(/[^\x20-\x7E]|["\\]/g, "_");
  const disposition = `attachment; filename="${fallback}"`;
  if (fallback === filename) return disposition;

  const encoded = encodeURIComponent(filename).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `${disposition}; filename*=UTF-8''${encoded}`;
};
