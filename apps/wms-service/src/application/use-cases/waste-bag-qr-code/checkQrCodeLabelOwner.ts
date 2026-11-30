import WasteBagQrCodeRepository from '../../../domain/repositories/WasteBagQrCodeRepository';

export type QrCodeLabelOwnerError = 'QR_CODE_NOT_FOUND' | 'FORBIDDEN_ENTITY_MISMATCH';

/**
 * Label QR wajib terdaftar dan milik faskes user, dicek sebelum status kantongnya supaya status
 * label faskes lain tidak bocor (PIC1060-16827). Satu aturan untuk POST /mobile/enter-weight dan
 * /enter-weight/re-input (PIC1060-16848). Aturan label bekas sengaja beda per endpoint:
 * enter-weight menerima QR batal salah berat (Timbang Ulang), re-input menolaknya.
 */
export async function checkQrCodeLabelOwner(
  repository: WasteBagQrCodeRepository,
  qrCode: string,
  healthcareFacilityId: number,
): Promise<QrCodeLabelOwnerError | null> {
  const owner = await repository.getQrCodeOwnerFacilityId(qrCode);
  if (owner === null) return 'QR_CODE_NOT_FOUND';
  if (owner !== Number(healthcareFacilityId)) return 'FORBIDDEN_ENTITY_MISMATCH';
  return null;
}
