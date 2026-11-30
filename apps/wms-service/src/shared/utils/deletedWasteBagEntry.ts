// A soft-deleted waste bag is reported twice: a deleted entry (-) followed by its original
// entry (+), so reports keep an audit trail while their sums stay net.

const DELETED_QR_SUFFIX = '_deleted';
// Soft-deleted bags store their QR as `<qrCode>_deleted_<id>` to free the unique QR code.
const STORED_DELETED_QR_SUFFIX = /_deleted(_\d+)?$/;
// Format QR kantong terhapus yang membebaskan QR aslinya; sepasang dengan STORED_DELETED_QR_SUFFIX.
export function toStoredDeletedQrCode(qrCode: string, wasteBagId: number): string {
  return `${qrCode}${DELETED_QR_SUFFIX}_${wasteBagId}`;
}

const AMOUNT_FIELDS = ['weightInKgs', 'weightOutKgs'];

// DECIMAL columns come back from mysql2 as strings ("100.00"), so flip the sign on the
// string itself to keep deleted-entry rows serialized the same way as normal rows.
function negateAmount(value: any): any {
  if (value === null || value === undefined || Number(value) === 0) return value;
  if (typeof value === 'number') return -value;
  const text = String(value);
  return text.startsWith('-') ? text.slice(1) : `-${text}`;
}

// Expects the row to carry `qrCode` and `deletedAt`; amount fields are negated when present.
function toWasteBagEntries(row: any): { entry: any; deletedEntry: any } {
  if (!row.deletedAt) return { entry: { ...row, entryType: 'IN' }, deletedEntry: null };

  const originalQrCode = String(row.qrCode ?? '').replace(STORED_DELETED_QR_SUFFIX, '');
  const deletedEntry: any = {
    ...row,
    qrCode: `${originalQrCode}${DELETED_QR_SUFFIX}`,
    entryType: 'DELETED',
  };
  AMOUNT_FIELDS.forEach((field) => {
    if (field in row) deletedEntry[field] = negateAmount(row[field]);
  });

  return { entry: { ...row, qrCode: originalQrCode, entryType: 'IN' }, deletedEntry };
}

export function expandDeletedWasteBags(rows: any[]): any[] {
  return rows.flatMap((row) => {
    const { entry, deletedEntry } = toWasteBagEntries(row);
    return deletedEntry ? [deletedEntry, entry] : [entry];
  });
}
