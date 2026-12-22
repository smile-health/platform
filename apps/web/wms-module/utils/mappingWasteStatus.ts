import i18n from '@/locales/i18n';

export const mapWasteStatus = (
  status: string,
  providerType?: string
): string => {
  if (!status) return '-';

  let displayProviderType = 'Pengolah';
  let displayLandfilled = 'Ditimbus';
  let displayRecycled = 'Diterima Pemanfaat';
  let displayDisposed = 'Diterima Pembuangan Akhir';
  const isRu = i18n.language === 'ru';
  const residue = isRu ? 'Остаток' : 'Residue';
  let displayLandfilledEn = isRu ? 'Захоронено' : 'Landfilled';
  let displayRecycledEn = isRu ? 'Переработано' : 'Recycled';

  if (providerType) {
    switch (providerType) {
      case 'TRANSPORTER_RECYCLER':
        displayProviderType = 'Pemanfaat';
        break;
      case 'TRANSPORTER_LANDFILL':
        displayProviderType = 'Penimbus';
        break;
      case 'TRANSPORTER_TREATMENT':
        displayLandfilled = 'Residu';
        displayRecycled = 'Residu';
        displayLandfilledEn = residue;
        displayRecycledEn = residue;
        break;
      case 'TRANSPORTER_GOVERNMENT_WASTE_BANK':
        displayDisposed = 'Diolah Bank Sampah';
        displayProviderType = 'Bank Sampah';
        break;
      default:
        displayProviderType = providerType;
        break;
    }
  }

  return i18n.t(`waste_status.${status}`, {
    providerType: displayProviderType,
    landfilled: displayLandfilled,
    recycled: displayRecycled,
    landfilledEn: displayLandfilledEn,
    recycledEn: displayRecycledEn,
    disposed: displayDisposed,
    defaultValue: status,
  });
};
