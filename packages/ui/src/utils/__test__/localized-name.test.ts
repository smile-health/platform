import {
  getLocalizedCompositeName,
  getLocalizedActivityName,
  getLocalizedMasterName,
  getLocalizedProgramName,
  getLocalizedRoleName,
  getLocalizedStaticLabel,
  localizeOptionLabel,
  normalizeLabel,
} from '#utils/localized-name'

describe('normalizeLabel', () => {
  it('lowercases and joins words with underscore', () => {
    expect(normalizeLabel('  Super Admin ')).toBe('super_admin')
    expect(normalizeLabel('ESSENTIAL MEDICHINES')).toBe('essential_medichines')
    expect(normalizeLabel('Vendor-IoT')).toBe('vendor_iot')
  })
})

describe('getLocalizedProgramName', () => {
  it('translates by program key first', () => {
    expect(
      getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'ar')
    ).toBe('التحصين')
    expect(
      getLocalizedProgramName(
        { key: 'immunization_beneficiaries', name: 'IMMUNIZATION' },
        'ar'
      )
    ).toBe('تحصين المستفيدين')
  })

  it('keeps dengue and dengue beneficiaries apart', () => {
    const dengue = getLocalizedProgramName({ key: 'dengue', name: 'DENGUE' }, 'ar')
    const beneficiaries = getLocalizedProgramName(
      { key: 'dengue_beneficiaries', name: 'DENGUE' },
      'ar'
    )
    expect(dengue).toBe('حمى الضنك')
    expect(beneficiaries).toBe('حمى الضنك للمستفيدين')
    expect(beneficiaries).not.toBe(dengue)
  })

  it('falls back to the label when the key is missing or unknown', () => {
    expect(getLocalizedProgramName({ name: 'MALARIA' }, 'ar')).toBe('الملاريا')
    expect(
      getLocalizedProgramName({ key: 'custom', name: 'Essential Medichines' }, 'ar')
    ).toBe('الأدوية الأساسية')
    expect(getLocalizedProgramName('WASTE MANAGEMENT', 'ar')).toBe(
      'إدارة النفايات'
    )
  })

  it('translates every program seeded from the prod master', () => {
    const ar = (key: string, name: string) =>
      getLocalizedProgramName({ key, name }, 'ar')
    expect(ar('dengue', 'DENGUE')).toBe('حمى الضنك')
    expect(ar('Haji', 'HAJI')).toBe('الحج')
    expect(ar('Antivenom', 'ANTIVENOM')).toBe('مضادات السموم')
    expect(ar('kesling', 'KESEHATAN LINGKUNGAN')).toBe('الصحة البيئية')
    expect(getLocalizedProgramName('KESEHATAN JIWA', 'ar')).toBe('الصحة النفسية')
    expect(getLocalizedProgramName('KANKER', 'ar')).toBe('السرطان')
  })

  it('accepts regional language codes', () => {
    expect(getLocalizedProgramName({ key: 'tb', name: 'TB' }, 'ar-SA')).toBe(
      'السل'
    )
  })

  it('returns the original name for unknown programs', () => {
    expect(getLocalizedProgramName({ key: 'x', name: 'NEW PROGRAM' }, 'ar')).toBe(
      'NEW PROGRAM'
    )
  })

  it('returns the original name for languages without a dictionary', () => {
    expect(getLocalizedProgramName({ key: 'tb', name: 'TB' }, 'en')).toBe('TB')
    expect(getLocalizedProgramName({ key: 'tb', name: 'TB' }, 'id')).toBe('TB')
    expect(getLocalizedProgramName({ key: 'tb', name: 'TB' }, undefined)).toBe(
      'TB'
    )
  })

  it('handles empty input', () => {
    expect(getLocalizedProgramName(null, 'ar')).toBe('')
    expect(getLocalizedProgramName(undefined, 'ar')).toBe('')
    expect(getLocalizedProgramName({ key: null, name: null }, 'ar')).toBe('')
  })
})

describe('getLocalizedRoleName', () => {
  it('translates SMILE and WMS role labels', () => {
    expect(getLocalizedRoleName('Super Admin', 'ar')).toBe('المسؤول العام')
    expect(getLocalizedRoleName('SUPERADMIN', 'ar')).toBe('المسؤول العام')
    expect(getLocalizedRoleName('Manufaktur', 'ar')).toBe('مُصنِّع')
    expect(getLocalizedRoleName('Operator Pengangkut', 'ar')).toBe(
      'مشغّل النقل'
    )
    expect(getLocalizedRoleName('Operator Transporter', 'ar')).toBe(
      'مشغّل النقل'
    )
  })

  it('keeps unknown roles and other languages unchanged', () => {
    expect(getLocalizedRoleName('Auditor', 'ar')).toBe('Auditor')
    expect(getLocalizedRoleName('Manager', 'en')).toBe('Manager')
  })

  it('handles empty input', () => {
    expect(getLocalizedRoleName(null, 'ar')).toBe('')
    expect(getLocalizedRoleName(undefined, 'ar')).toBe('')
    expect(getLocalizedRoleName('', 'ar')).toBe('')
  })
})

describe('getLocalizedStaticLabel', () => {
  it('translates hardcoded column and filter labels', () => {
    expect(getLocalizedStaticLabel('No.', 'ar')).toBe('رقم')
    expect(getLocalizedStaticLabel('SI.No', 'ar')).toBe('رقم')
    expect(getLocalizedStaticLabel('Material', 'ar')).toBe('المادة')
    expect(getLocalizedStaticLabel('Batch', 'ar')).toBe('الدفعة')
    expect(getLocalizedStaticLabel('Normal', 'ar')).toBe('طبيعي')
    expect(getLocalizedStaticLabel('Max', 'ar')).toBe('الحد الأقصى')
  })

  it('keeps a trailing colon', () => {
    expect(getLocalizedStaticLabel('Status :', 'ar')).toBe('الحالة :')
  })

  it('leaves unknown labels, non-strings and other languages untouched', () => {
    expect(getLocalizedStaticLabel('SKU', 'ar')).toBe('SKU')
    expect(getLocalizedStaticLabel('Material', 'en')).toBe('Material')
    expect(getLocalizedStaticLabel('Material', 'id')).toBe('Material')
    const node = { type: 'span' }
    expect(getLocalizedStaticLabel(node, 'ar')).toBe(node)
    expect(getLocalizedStaticLabel(undefined, 'ar')).toBeUndefined()
  })
})

describe('getLocalizedActivityName', () => {
  it('translates demo activity names by label', () => {
    expect(getLocalizedActivityName('Malaria - Rutin', 'ar')).toBe('الملاريا - روتيني')
    expect(getLocalizedActivityName('ORI/Crash Program', 'ar')).toBe(
      'التحصين للاستجابة للفاشيات / برنامج مكثف (ORI)'
    )
    expect(getLocalizedActivityName('Lanjutan & Khusus', 'ar')).toBe(
      'الجرعات المعزِّزة والتحصين الخاص'
    )
    expect(getLocalizedActivityName('COVID-19', 'ar')).toBe('كوفيد-19')
    expect(getLocalizedActivityName('Haji - Program', 'ar')).toBe('صحة الحجاج - البرنامج')
    expect(getLocalizedActivityName('Pemeriksaan Air', 'ar')).toBe('فحص المياه')
    expect(getLocalizedActivityName('Pencegahan/PrEP', 'ar')).toBe(
      'الوقاية - العلاج الوقائي قبل التعرض (PrEP)'
    )
  })

  it('keeps unknown names, non-strings and other languages', () => {
    expect(getLocalizedActivityName('Aktivitas Baru', 'ar')).toBe('Aktivitas Baru')
    expect(getLocalizedActivityName('Rutin', 'id')).toBe('Rutin')
    expect(getLocalizedActivityName(undefined, 'ar')).toBeUndefined()
  })
})

describe('min/max labels', () => {
  it('translates lowercase min and max', () => {
    expect(getLocalizedStaticLabel('min', 'ar')).toBe('الحد الأدنى')
    expect(getLocalizedStaticLabel('max', 'ar')).toBe('الحد الأقصى')
    expect(getLocalizedStaticLabel('min', 'en')).toBe('min')
  })
})

describe('WHO terminology', () => {
  it('uses WHO EMRO terms for programs and EPI activities', () => {
    expect(getLocalizedProgramName({ key: 'hiv', name: 'HIV' }, 'ar')).toBe(
      'فيروس العوز المناعي البشري (HIV)'
    )
    expect(getLocalizedActivityName('Rutin', 'ar')).toBe('التحصين الروتيني')
    expect(getLocalizedActivityName('BIAS', 'ar')).toBe(
      'شهر التحصين المدرسي (BIAS)'
    )
    expect(getLocalizedActivityName('PD3I', 'ar')).toBe(
      'الأمراض التي يمكن الوقاية منها باللقاحات (PD3I)'
    )
    expect(getLocalizedActivityName('Malaria - MBS', 'ar')).toBe(
      'الملاريا - المسح الدموي الجماعي (MBS)'
    )
  })
})

describe('getLocalizedMasterName', () => {
  it('translates transaction types from Indonesian or English titles', () => {
    expect(getLocalizedMasterName('Pengeluaran', 'ar')).toBe('صرف')
    expect(getLocalizedMasterName('Receive', 'ar')).toBe('استلام')
    expect(getLocalizedMasterName('Pembatalan Pembuangan', 'ar')).toBe(
      'إلغاء الإتلاف'
    )
    expect(getLocalizedMasterName('Transfer Stok', 'ar')).toBe('نقل المخزون')
  })

  it('translates transaction reasons and budget sources', () => {
    expect(getLocalizedMasterName('Kedaluwarsa/ED', 'ar')).toBe(
      'منتهي الصلاحية'
    )
    expect(getLocalizedMasterName('Beku', 'ar')).toBe('تعرّض للتجميد')
    expect(getLocalizedMasterName('Uji BPOM (Siapkan Berita Acara)', 'ar')).toBe(
      'اختبار هيئة الرقابة على الأدوية BPOM (إعداد محضر)'
    )
    expect(getLocalizedMasterName('APBD-II', 'ar')).toBe(
      'ميزانية المنطقة أو المدينة (APBD-II)'
    )
    expect(getLocalizedMasterName('Lainnya', 'ar')).toBe('أخرى')
  })

  it('prefers activity names and falls back to the original', () => {
    expect(getLocalizedMasterName('Kampanye', 'ar')).toBe('حملة التحصين')
    expect(getLocalizedMasterName('Alasan Baru', 'ar')).toBe('Alasan Baru')
    expect(getLocalizedMasterName('Pengeluaran', 'id')).toBe('Pengeluaran')
    expect(getLocalizedMasterName(undefined, 'ar')).toBeUndefined()
  })
})

describe('localizeOptionLabel', () => {
  it('localizes string labels of select options', () => {
    expect(localizeOptionLabel({ label: 'Rusak' }, 'ar')).toBe('تالف')
    expect(localizeOptionLabel({ label: 'Rutin' }, 'ar')).toBe(
      'التحصين الروتيني'
    )
    const node = { type: 'span' }
    expect(localizeOptionLabel({ label: node }, 'ar')).toBe(node)
    expect(localizeOptionLabel(null, 'ar')).toBeUndefined()
  })
})

describe('server option labels', () => {
  it.each([
    ['Last Mile', 'Конечное распределение', 'الميل الأخير'],
    ['Reduce Stock', 'Уменьшение запаса', 'تخفيض المخزون'],
    ['Outbreak', 'Вспышка', 'تفشٍ'],
    ['Low Stock', 'Низкий запас', 'مخزون منخفض'],
    ['Referral Back', 'Обратное направление', 'إحالة عكسية'],
    ['Broken', 'Разбито', 'مكسور'],
    ['Damaged', 'Повреждено', 'تالف'],
    ['Clinical/Medical', 'Клинические/медицинские', 'سريرية/طبية'],
    [
      'Handed over to the Health Unit',
      'Передано в подразделение гигиены окружающей среды',
      'تم التسليم إلى وحدة الصحة',
    ],
  ])('localizes %s', (label, ru, ar) => {
    expect(localizeOptionLabel({ label }, 'ru')).toBe(ru)
    expect(localizeOptionLabel({ label }, 'ar')).toBe(ar)
    expect(localizeOptionLabel({ label }, 'en')).toBe(label)
  })
})

describe('English names', () => {
  it('translates Indonesian backend names', () => {
    const en = (key: string, name: string) =>
      getLocalizedProgramName({ key, name }, 'en')
    expect(en('immunization', 'IMUNISASI')).toBe('Immunization')
    expect(en('keswa', 'KESEHATAN JIWA')).toBe('Mental Health')
    expect(getLocalizedProgramName('OBAT ESSENSIAL', 'en')).toBe(
      'Essential Medicines'
    )
    expect(getLocalizedRoleName('Operator Pengangkut', 'en')).toBe(
      'Transport Operator'
    )
    expect(getLocalizedActivityName('Rutin', 'en')).toBe('Routine Immunization')
    expect(getLocalizedMasterName('Kedaluwarsa/ED', 'en')).toBe('Expired')
    expect(getLocalizedMasterName('Pengeluaran', 'en')).toBe('Issue')
    expect(getLocalizedMasterName('APOTEKER', 'en')).toBe('Pharmacist')
    expect(getLocalizedStaticLabel('Murid Kelas 1 SD', 'en')).toBe(
      'Grade 1 Students'
    )
  })
})

describe('Russian names', () => {
  it('translates names from Indonesian or English labels', () => {
    expect(getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'ru')).toBe('Иммунизация')
    expect(getLocalizedMasterName('Pembuangan', 'ru')).toBe('Списание')
    expect(getLocalizedMasterName('Discard', 'ru')).toBe('Списание')
    expect(getLocalizedStaticLabel('Status :', 'ru')).toBe('Статус :')
  })

  it('translates each part of a combined waste name', () => {
    expect(getLocalizedCompositeName('Domestic - Inorganic - Metal', 'ru')).toBe(
      'Бытовые - Неорганические - Металл'
    )
    expect(getLocalizedCompositeName('Domestic - Anorganik', 'en')).toBe(
      'Domestic - Inorganic'
    )
    expect(getLocalizedCompositeName('Domestic - Inorganic', 'id')).toBe(
      'Domestic - Inorganic'
    )
  })
})

describe('location level labels', () => {
  it('translates the English server fallback in Russian', () => {
    const ru = (label: string) => getLocalizedStaticLabel(label, 'ru')
    expect(ru('Province')).toBe('Провинция')
    expect(ru('Select regency')).toBe('Выберите город/округ')
    expect(ru('Sub-district')).toBe('Подокруг')
    expect(ru('Select village')).toBe('Выберите деревню')
  })

  it('keeps labels the server already translated', () => {
    expect(getLocalizedStaticLabel('Провинция', 'ru')).toBe('Провинция')
    expect(getLocalizedStaticLabel('المحافظة', 'ar')).toBe('المحافظة')
    expect(getLocalizedStaticLabel('Kecamatan', 'id')).toBe('Kecamatan')
    expect(getLocalizedStaticLabel('County', 'ru')).toBe('County')
  })
})

describe('Chinese names', () => {
  it('translates names from Indonesian or English labels', () => {
    expect(
      getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'zh')
    ).toBe('免疫接种')
    expect(getLocalizedRoleName('Operator Pengangkut', 'zh')).toBe('运输操作员')
    expect(getLocalizedActivityName('Rutin', 'zh-CN')).toBe('常规免疫')
    expect(getLocalizedMasterName('Pembuangan', 'zh')).toBe('报废')
    expect(getLocalizedMasterName('Last Mile', 'zh')).toBe('末端分发')
    expect(getLocalizedStaticLabel('Select regency', 'zh')).toBe('请选择市/县')
    expect(getLocalizedCompositeName('Domestic - Inorganic - Metal', 'zh')).toBe(
      '生活垃圾 - 无机 - 金属'
    )
  })
})

describe('Japanese names', () => {
  it('translates names from Indonesian or English labels', () => {
    expect(
      getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'ja')
    ).toBe('予防接種')
    expect(getLocalizedRoleName('Operator Pengangkut', 'ja')).toBe('運搬オペレーター')
    expect(getLocalizedActivityName('Rutin', 'ja-JP')).toBe('定期接種')
    expect(getLocalizedMasterName('Pembuangan', 'ja')).toBe('廃棄')
    expect(getLocalizedMasterName('Last Mile', 'ja')).toBe('ラストマイル配布')
    expect(getLocalizedStaticLabel('Select regency', 'ja')).toBe('県・市を選択')
    expect(getLocalizedCompositeName('Domestic - Inorganic - Metal', 'ja')).toBe(
      '一般廃棄物 - 無機 - 金属'
    )
  })
})

describe('French names', () => {
  it('translates names from Indonesian or English labels', () => {
    expect(
      getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'fr')
    ).toBe('Vaccination')
    expect(getLocalizedRoleName('Operator Pengangkut', 'fr')).toBe(
      'Opérateur de transport'
    )
    expect(getLocalizedActivityName('Rutin', 'fr-FR')).toBe('Vaccination de routine')
    expect(getLocalizedMasterName('Pembuangan', 'fr')).toBe('Mise au rebut')
    expect(getLocalizedMasterName('Last Mile', 'fr')).toBe(
      'Distribution du dernier kilomètre'
    )
    expect(getLocalizedStaticLabel('Select regency', 'fr')).toBe(
      'Sélectionner un district/une ville'
    )
    expect(getLocalizedCompositeName('Domestic - Inorganic - Metal', 'fr')).toBe(
      'Ménagers - Inorganiques - Métal'
    )
  })
})

describe('Swahili names', () => {
  it('translates names from Indonesian or English labels', () => {
    expect(
      getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'sw')
    ).toBe('Chanjo')
    expect(getLocalizedRoleName('Operator Pengangkut', 'sw')).toBe('Opereta wa usafirishaji')
    expect(getLocalizedActivityName('Rutin', 'sw-KE')).toBe('Chanjo ya kawaida')
    expect(getLocalizedMasterName('Pembuangan', 'sw')).toBe('Utupaji')
    expect(getLocalizedMasterName('Last Mile', 'sw')).toBe('Usambazaji wa mwisho')
    expect(getLocalizedStaticLabel('Select regency', 'sw')).toBe('Chagua wilaya/jiji')
    expect(getLocalizedCompositeName('Domestic - Inorganic - Metal', 'sw')).toBe(
      'Za kawaida - Zisizo za kikaboni - Metali'
    )
  })
})

describe('Spanish names', () => {
  it('translates names from Indonesian or English labels', () => {
    expect(
      getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'es')
    ).toBe('Inmunización')
    expect(getLocalizedRoleName('Operator Pengangkut', 'es')).toBe('Operador de transporte')
    expect(getLocalizedActivityName('Rutin', 'es-ES')).toBe('Inmunización sistemática')
    expect(getLocalizedMasterName('Pembuangan', 'es')).toBe('Descarte')
    expect(getLocalizedMasterName('Last Mile', 'es')).toBe('Última milla')
    expect(getLocalizedStaticLabel('Select regency', 'es')).toBe('Seleccione ciudad/distrito')
    expect(getLocalizedCompositeName('Domestic - Inorganic - Metal', 'es')).toBe(
      'Doméstico - Inorgánico - Metal'
    )
  })
})

describe('Hindi names', () => {
  it('translates names from Indonesian or English labels', () => {
    expect(
      getLocalizedProgramName({ key: 'immunization', name: 'IMUNISASI' }, 'hi')
    ).toBe('टीकाकरण')
    expect(getLocalizedRoleName('Operator Pengangkut', 'hi')).toBe('परिवहन ऑपरेटर')
    expect(getLocalizedActivityName('Rutin', 'hi-IN')).toBe('नियमित टीकाकरण')
    expect(getLocalizedMasterName('Pembuangan', 'hi')).toBe('डिस्कार्ड')
    expect(getLocalizedStaticLabel('Select regency', 'hi')).toBe('ज़िला/शहर चुनें')
    expect(getLocalizedCompositeName('Domestic - Inorganic - Metal', 'hi')).toBe(
      'घरेलू - अजैविक - धातु'
    )
  })
})
