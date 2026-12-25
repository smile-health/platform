import i18n from '@/locales/i18n';

const EN_TERMS = {
  residue: 'Residue',
  landfilled: 'Landfilled',
  recycled: 'Recycled',
};

/** Isian `{{landfilledEn}}` dan `{{recycledEn}}`; bahasa lain memakai Inggris. */
const STATUS_TERMS: Record<string, typeof EN_TERMS> = {
  ru: { residue: 'Остаток', landfilled: 'Захоронено', recycled: 'Переработано' },
  zh: { residue: '残余物', landfilled: '已填埋', recycled: '已回收利用' },
  ja: { residue: '残渣', landfilled: '埋立済み', recycled: 'リサイクル済み' },
  fr: { residue: 'Résidus', landfilled: 'Enfoui', recycled: 'Recyclé' },
  sw: { residue: 'Mabaki', landfilled: 'Imefukiwa', recycled: 'Imerejelezwa' },
  es: { residue: 'Remanente', landfilled: 'En relleno sanitario', recycled: 'Reciclada' },
  hi: { residue: 'अवशेष', landfilled: 'लैंडफ़िल किया गया', recycled: 'पुनर्चक्रित' },
};

export const mapWasteStatus = (
  status: string,
  providerType?: string
): string => {
  if (!status) return '-';

  let displayProviderType = 'Pengolah';
  let displayLandfilled = 'Ditimbus';
  let displayRecycled = 'Diterima Pemanfaat';
  let displayDisposed = 'Diterima Pembuangan Akhir';
  const terms = STATUS_TERMS[i18n.language] ?? EN_TERMS;
  let displayLandfilledEn = terms.landfilled;
  let displayRecycledEn = terms.recycled;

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
        displayLandfilledEn = terms.residue;
        displayRecycledEn = terms.residue;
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
