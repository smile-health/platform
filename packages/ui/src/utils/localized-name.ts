import { EN_NAMES } from './localized-name.en'
import { RU_NAMES } from './localized-name.ru'
import { FR_NAMES } from './localized-name.fr'
import { HI_NAMES } from './localized-name.hi'
import { JA_NAMES } from './localized-name.ja'
import { SW_NAMES } from './localized-name.sw'
import { ES_NAMES } from './localized-name.es'
import { ZH_NAMES } from './localized-name.zh'
import type { NameDictionary } from './localized-name.types'

/**
 * Nama program dan nama role berasal dari data backend (kolom `workspaces.name`
 * dan `roles.name`), bukan teks UI, jadi tidak ikut kamus i18next. Backend
 * menyimpannya dalam bahasa Indonesia, jadi untuk bahasa lain nama
 * diterjemahkan di klien (kamus tiap bahasa ada di
 * localized-name.<bahasa>.ts, kecuali `ar` yang ada di berkas ini).
 * Pencarian memakai `key` program dulu, lalu label yang dinormalisasi. Kalau
 * tidak ada terjemahan, nama asli dikembalikan apa adanya.
 *
 * Hanya untuk tampilan. Jangan dipakai pada nilai form yang dikirim balik ke API.
 */

export const PROGRAM_NAMES: Record<string, NameDictionary> = {
  en: EN_NAMES.programs,
  ru: RU_NAMES.programs,
  zh: ZH_NAMES.programs,
  ja: JA_NAMES.programs,
  fr: FR_NAMES.programs,
  sw: SW_NAMES.programs,
  es: ES_NAMES.programs,
  hi: HI_NAMES.programs,
  ar: {
    byKey: {
      waste_management: 'إدارة النفايات',
      immunization_beneficiaries: 'تحصين المستفيدين',
      immunization: 'التحصين',
      malaria: 'الملاريا',
      tb: 'السل',
      hiv: 'فيروس العوز المناعي البشري (HIV)',
      logistic: 'الأدوية الأساسية',
      dengue: 'حمى الضنك',
      dengue_beneficiaries: 'حمى الضنك للمستفيدين',
      'bmhp-skrining': 'الفحص الصحي المجاني (PKG)',
      cancer: 'السرطان',
      hepatitis: 'التهاب الكبد الفيروسي',
      keswa: 'الصحة النفسية',
      frambusia: 'الداء العليقي',
      filariasis: 'داء الفيلاريات اللمفي',
      diare: 'أمراض الإسهال',
      kusta: 'الجذام',
      kesga: 'صحة الأسرة',
      kesling: 'الصحة البيئية',
      Haji: 'الحج',
      Antivenom: 'مضادات السموم',
      rabies: 'داء الكلب',
    },
    byLabel: {
      waste_management: 'إدارة النفايات',
      immunization: 'تحصين المستفيدين',
      imunisasi: 'التحصين',
      malaria: 'الملاريا',
      tb: 'السل',
      tuberculosis: 'السل',
      tuberkulosis: 'السل',
      hiv: 'فيروس العوز المناعي البشري (HIV)',
      essential_medichines: 'الأدوية الأساسية',
      essential_medicines: 'الأدوية الأساسية',
      logistic: 'الأدوية الأساسية',
      global: 'عام',
      dengue: 'حمى الضنك',
      pkg: 'الفحص الصحي المجاني (PKG)',
      kanker: 'السرطان',
      cancer: 'السرطان',
      hepatitis: 'التهاب الكبد الفيروسي',
      kesehatan_jiwa: 'الصحة النفسية',
      frambusia: 'الداء العليقي',
      filariasis: 'داء الفيلاريات اللمفي',
      diare: 'أمراض الإسهال',
      kusta: 'الجذام',
      kesehatan_keluarga: 'صحة الأسرة',
      kesehatan_lingkungan: 'الصحة البيئية',
      haji: 'الحج',
      antivenom: 'مضادات السموم',
      rabies: 'داء الكلب',
    },
  },
}

export const ROLE_NAMES: Record<string, NameDictionary> = {
  en: EN_NAMES.roles,
  ru: RU_NAMES.roles,
  zh: ZH_NAMES.roles,
  ja: JA_NAMES.roles,
  fr: FR_NAMES.roles,
  sw: SW_NAMES.roles,
  es: ES_NAMES.roles,
  hi: HI_NAMES.roles,
  ar: {
    byLabel: {
      super_admin: 'المسؤول العام',
      superadmin: 'المسؤول العام',
      admin: 'مسؤول',
      manager: 'مدير',
      operator: 'مشغّل',
      third_party: 'طرف ثالث',
      vendor_iot: 'مورّد إنترنت الأشياء',
      manufaktur: 'مُصنِّع',
      manufacture: 'مُصنِّع',
      manufacturer: 'مُصنِّع',
      operator_covid: 'مشغّل كوفيد',
      distributor_covid: 'موزّع كوفيد',
      manager_covid: 'مدير كوفيد',
      contact_center: 'مركز الاتصال',
      admin_so: 'مسؤول الجرد',
      // Role WMS (waste management)
      sanitarian: 'مفتش الصحة البيئية',
      operator_pengangkut: 'مشغّل النقل',
      operator_transporter: 'مشغّل النقل',
      operator_pengolah: 'مشغّل المعالجة',
      operator_treatment: 'مشغّل المعالجة',
      operator_penimbus: 'مشغّل الطمر',
      operator_landfill: 'مشغّل الطمر',
      operator_pemanfaat: 'مشغّل إعادة التدوير',
      operator_recycler: 'مشغّل إعادة التدوير',
      operator_pengangkut_khusus: 'مشغّل النقل المتخصص',
      operator_specialized_transport: 'مشغّل النقل المتخصص',
      pengangkut_limbah_lokal: 'ناقل النفايات المحلي',
      operator_local_transporter: 'ناقل النفايات المحلي',
      operator_bank_sampah: 'مشغّل بنك النفايات',
      operator_waste_bank: 'مشغّل بنك النفايات',
    },
  },
}

export const normalizeLabel = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')

const baseLanguage = (language?: string | null) =>
  (language ?? '').toLowerCase().split('-')[0] ?? ''

type ProgramLike = { key?: string | null; name?: string | null }

export function getLocalizedProgramName(
  program: ProgramLike | string | null | undefined,
  language?: string | null
): string {
  if (!program) return ''
  const name = typeof program === 'string' ? program : (program.name ?? '')
  const key = typeof program === 'string' ? undefined : program.key
  const dictionary = PROGRAM_NAMES[baseLanguage(language)]
  if (!dictionary) return name

  if (key && dictionary.byKey?.[key]) return dictionary.byKey[key]
  return dictionary.byLabel[normalizeLabel(name)] ?? name
}

export function getLocalizedRoleName(
  roleLabel: string | null | undefined,
  language?: string | null
): string {
  if (!roleLabel) return roleLabel ?? ''
  const dictionary = ROLE_NAMES[baseLanguage(language)]
  if (!dictionary) return roleLabel
  return dictionary.byLabel[normalizeLabel(roleLabel)] ?? roleLabel
}

/**
 * Label statis yang ditulis langsung di kode (header kolom `'No.'`, label
 * filter `'Material'`, dst.), bukan lewat i18next. Dipakai terpusat di
 * DataTable dan Filter supaya ratusan definisi kolom tidak perlu diubah satu
 * per satu. Akhiran titik dua (`'Status :'`) dipertahankan.
 */
export const STATIC_LABELS: Record<string, Record<string, string>> = {
  en: EN_NAMES.staticLabels,
  ru: RU_NAMES.staticLabels,
  zh: ZH_NAMES.staticLabels,
  ja: JA_NAMES.staticLabels,
  fr: FR_NAMES.staticLabels,
  sw: SW_NAMES.staticLabels,
  es: ES_NAMES.staticLabels,
  hi: HI_NAMES.staticLabels,
  ar: {
    no: 'رقم',
    si_no: 'رقم',
    status: 'الحالة',
    item: 'العنصر',
    min: 'الحد الأدنى',
    max: 'الحد الأقصى',
    total: 'الإجمالي',
    program: 'البرنامج',
    material: 'المادة',
    batch: 'الدفعة',
    tag: 'الوسم',
    name: 'الاسم',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    action: 'إجراء',
    quantity: 'الكمية',
    qty: 'الكمية',
    entity: 'الكيان',
    activity: 'النشاط',
    type: 'النوع',
    date: 'التاريخ',
    data: 'بيانات',
    normal: 'طبيعي',
    top_down: 'من الأعلى إلى الأسفل',
    bottom_up: 'من الأسفل إلى الأعلى',
    default: 'افتراضي',
    rabies: 'داء الكلب',
    dengue: 'حمى الضنك',
  },
}

export function getLocalizedStaticLabel<T>(
  label: T,
  language?: string | null
): T | string {
  if (typeof label !== 'string' || !label) return label
  const dictionary = STATIC_LABELS[baseLanguage(language)]
  if (!dictionary) return label
  const match = /^(.*?)(\s*:\s*)?$/.exec(label)
  const core = match?.[1] ?? label
  const suffix = match?.[2] ? ' :' : ''
  const translated = dictionary[normalizeLabel(core)]
  return translated ? `${translated}${suffix}` : label
}

/**
 * Nama aktivitas (`ws_activities.name`) juga data backend. Dicocokkan lewat
 * label saja karena `code` tidak unik (mis. `ori` dipakai "ORI" dan
 * "ORI/Crash Program").
 */
export const ACTIVITY_NAMES: Record<string, Record<string, string>> = {
  en: EN_NAMES.activities,
  ru: RU_NAMES.activities,
  zh: ZH_NAMES.activities,
  ja: JA_NAMES.activities,
  fr: FR_NAMES.activities,
  sw: SW_NAMES.activities,
  es: ES_NAMES.activities,
  hi: HI_NAMES.activities,
  // Istilah mengikuti terminologi WHO EMRO (EPI, Global TB Programme, malaria).
  ar: {
    malaria_rutin: 'الملاريا - روتيني',
    malaria_mbs: 'الملاريا - المسح الدموي الجماعي (MBS)',
    tb_program: 'السل - البرنامج',
    hiv_program: 'فيروس العوز المناعي البشري - البرنامج',
    obat_pkd: 'الأدوية - الرعاية الصحية الأولية (PKD)',
    tb_so: 'السل الحساس للأدوية (SO)',
    tb_ro: 'السل المقاوم للأدوية (RO)',
    tb_tpt: 'العلاج الوقائي من السل (TPT)',
    tb_non_oat: 'السل - مستلزمات غير الأدوية المضادة للسل',
    rutin: 'التحصين الروتيني',
    routine: 'التحصين الروتيني',
    bias: 'شهر التحصين المدرسي (BIAS)',
    ori: 'التحصين للاستجابة للفاشيات (ORI)',
    ori_crash_program: 'التحصين للاستجابة للفاشيات / برنامج مكثف (ORI)',
    kampanye: 'حملة التحصين',
    campaign: 'حملة التحصين',
    covid_19: 'كوفيد-19',
    bian: 'الشهر الوطني لتحصين الأطفال (BIAN)',
    lanjutan_khusus: 'الجرعات المعزِّزة والتحصين الخاص',
    rabies: 'داء الكلب',
    pd3i: 'الأمراض التي يمكن الوقاية منها باللقاحات (PD3I)',
    dengue: 'حمى الضنك',
    antivenom_program: 'مضادات السموم - البرنامج',
    bmhp_skrining: 'المستلزمات الطبية الاستهلاكية - الفحص',
    diare_program: 'أمراض الإسهال - البرنامج',
    filariasis_program: 'داء الفيلاريات اللمفي - البرنامج',
    frambusia_program: 'الداء العليقي - البرنامج',
    gizi_program: 'التغذية - البرنامج',
    haji_program: 'صحة الحجاج - البرنامج',
    hepatitis_program: 'التهاب الكبد الفيروسي - البرنامج',
    kanker_program: 'السرطان - البرنامج',
    kia_program: 'صحة الأم والطفل - البرنامج',
    keswa_program: 'الصحة النفسية - البرنامج',
    kusta_program: 'الجذام - البرنامج',
    kesehatan_lingkungan: 'الصحة البيئية',
    pemeriksaan_air: 'فحص المياه',
    pemeriksaan_pangan: 'فحص الأغذية',
    pemeriksaan_udara: 'فحص الهواء',
    pencegahan_prep: 'الوقاية - العلاج الوقائي قبل التعرض (PrEP)',
    pengendalian_vektor: 'مكافحة نواقل الأمراض',
  },
}

/**
 * Master data lain yang namanya disimpan di DB (judul tipe dan alasan
 * transaksi, sumber anggaran, satuan, subtipe material, tipe manufaktur).
 * API hanya mengirim `title` (Indonesia) dan kadang `title_en`, jadi bahasa
 * lain diterjemahkan di klien. Kunci = label Indonesia ATAU Inggris yang
 * dinormalisasi.
 */
export const MASTER_NAMES: Record<string, Record<string, string>> = {
  en: EN_NAMES.masters,
  ru: RU_NAMES.masters,
  zh: ZH_NAMES.masters,
  ja: JA_NAMES.masters,
  fr: FR_NAMES.masters,
  sw: SW_NAMES.masters,
  es: ES_NAMES.masters,
  hi: HI_NAMES.masters,
  ar: {
    // Tipe transaksi
    pengeluaran: 'صرف',
    issue: 'صرف',
    penerimaan: 'استلام',
    receive: 'استلام',
    pembuangan: 'إتلاف',
    discard: 'إتلاف',
    pengembalian_faskes: 'إرجاع من المرفق الصحي',
    return_of_health_facilities: 'إرجاع من المرفق الصحي',
    pengembalian: 'إرجاع',
    add_stock: 'إضافة مخزون',
    tambah_stok: 'إضافة مخزون',
    remove_stock: 'خصم مخزون',
    kurangi_stok: 'خصم مخزون',
    pembatalan_pembuangan: 'إلغاء الإتلاف',
    cancellation_of_discard: 'إلغاء الإتلاف',
    konsumsi: 'استهلاك',
    consumption: 'استهلاك',
    transfer_stok: 'نقل المخزون',
    transfer_stock: 'نقل المخزون',
    stok_opname: 'جرد المخزون',
    stock_count: 'جرد المخزون',
    penerimaan_vial_terbuka: 'استلام القارورة المفتوحة',
    open_vial_acceptance: 'استلام القارورة المفتوحة',
    // Alasan transaksi
    kedaluwarsa_ed: 'منتهي الصلاحية',
    kadaluarsa: 'منتهي الصلاحية',
    expired: 'منتهي الصلاحية',
    beku: 'تعرّض للتجميد',
    frozen: 'تعرّض للتجميد',
    pecah: 'مكسور',
    broken: 'مكسور',
    rusak: 'تالف',
    damaged: 'تالف',
    persediaan_menipis: 'مخزون غير كافٍ',
    unsufficient_supplies: 'مخزون غير كافٍ',
    persediaan_mencukupi: 'مخزون كافٍ',
    sufficient_supplies: 'مخزون كافٍ',
    tidak_ada_label: 'بلا ملصق',
    no_labels: 'بلا ملصق',
    uji_bpom_siapkan_berita_acara:
      'اختبار هيئة الرقابة على الأدوية BPOM (إعداد محضر)',
    bpom_test_prepare_document:
      'اختبار هيئة الرقابة على الأدوية BPOM (إعداد محضر)',
    lainnya: 'أخرى',
    others: 'أخرى',
    other: 'أخرى',
    kesalahan_input: 'خطأ في الإدخال',
    input_error: 'خطأ في الإدخال',
    audit: 'تدقيق',
    auditing: 'تدقيق',
    perbedaan_stok: 'فرق في المخزون',
    stock_differences: 'فرق في المخزون',
    alokasi_pusat: 'تخصيص مركزي',
    pembelian_langsung: 'شراء مباشر',
    input_stok_awal: 'إدخال الرصيد الافتتاحي',
    recall: 'سحب المنتج (Recall)',
    double_input_pembuangan: 'إدخال إتلاف مكرر',
    double_input_of_discard: 'إدخال إتلاف مكرر',
    salah_input_batch: 'إدخال دفعة خاطئة',
    incorrect_batch_input: 'إدخال دفعة خاطئة',
    salah_input_kuantitas: 'إدخال كمية خاطئة',
    incorrect_quantity_input: 'إدخال كمية خاطئة',
    salah_pilih_alasan: 'اختيار سبب خاطئ',
    wrong_reason: 'اختيار سبب خاطئ',
    salah_tipe_transaksi: 'نوع معاملة خاطئ',
    wrong_transaction_type: 'نوع معاملة خاطئ',
    user_salah_input: 'خطأ إدخال من المستخدم',
    incorrect_input_by_user: 'خطأ إدخال من المستخدم',
    uji_sampling_kemenkes: 'اختبار عينات وزارة الصحة',
    hibah: 'منحة',
    donation: 'منحة',
    bencana_alam: 'كوارث طبيعية',
    natural_disasters: 'كوارث طبيعية',
    pengembalian_dalam_gedung: 'إرجاع داخل المبنى',
    in_side_building_returns: 'إرجاع داخل المبنى',
    ads_dropper_bocor: 'تسرّب المحقنة ذاتية التعطيل (ADS) أو القطّارة',
    ads_dropper_leaks: 'تسرّب المحقنة ذاتية التعطيل (ADS) أو القطّارة',
    ads_dropper_bocor_cacat_produksi:
      'تسرّب المحقنة ذاتية التعطيل (ADS) أو القطّارة (عيب تصنيع)',
    ads_dropper_leaking_manufacturing_defect:
      'تسرّب المحقنة ذاتية التعطيل (ADS) أو القطّارة (عيب تصنيع)',
    dosis_kurang: 'نقص في الجرعات',
    less_dosages: 'نقص في الجرعات',
    perpanjangan_ed: 'تمديد تاريخ انتهاء الصلاحية',
    expiry_date_extension: 'تمديد تاريخ انتهاء الصلاحية',
    // Metode pemusnahan, tipe pengiriman, alasan order lain
    disposal_shipments: 'شحنات الإتلاف',
    trial: 'تجربة',
    self_disposal: 'إتلاف ذاتي',
    landfill: 'الطمر الصحي',
    incineration: 'الحرق',
    sterilization: 'التعقيم',
    reguler: 'عادي',
    regular: 'عادي',
    buffer_pusat: 'المخزون الاحتياطي المركزي',
    referral_back: 'إحالة عكسية',
    // Pilihan dari server (Tolgee 39): tipe, alasan, metode, dan instruksi
    handed_over_to_the_health_unit: 'تم التسليم إلى وحدة الصحة',
    diserahkan_ke_unit_kesling: 'تم التسليم إلى وحدة الصحة',
    bpom_kemenkes_test: 'اختبار BPOM/KEMENKES',
    uji_bpom_kemenkes: 'اختبار BPOM/KEMENKES',
    disposal_shipment: 'شحنة إتلاف',
    pengiriman_pemusnahan: 'شحنة إتلاف',
    incineration_pyrolysis: 'الحرق / الانحلال الحراري',
    insinerasi_pirolisis: 'الحرق / الانحلال الحراري',
    ditimbun: 'الطمر',
    pemusnahan_mandiri: 'الإتلاف الذاتي',
    sterilization_disinfection: 'التعقيم / التطهير',
    sterilisasi_disinfeksi: 'التعقيم / التطهير',
    uji_coba: 'تجريبي',
    double_data_entered: 'إدخال بيانات مزدوج',
    memasukkan_data_ganda: 'إدخال بيانات مزدوج',
    other_reason: 'سبب آخر',
    alasan_lainnya: 'سبب آخر',
    received_facility_request: 'طلب منشأة مستلِمة',
    menerima_permintaan_fasilitas: 'طلب منشأة مستلِمة',
    order_was_sent_incorrectly: 'تم إرسال الطلب بشكل خاطئ',
    pesanan_salah_kirim: 'تم إرسال الطلب بشكل خاطئ',
    low_stock: 'مخزون منخفض',
    outbreak: 'تفشٍ',
    wabah: 'تفشٍ',
    population_growth: 'نمو السكان',
    pertambahan_penduduk: 'نمو السكان',
    rujuk_balik: 'إحالة مرتجعة',
    sufficient_stock: 'مخزون كافٍ',
    report_incident: 'الإبلاغ عن حادث',
    laporkan_kejadian: 'الإبلاغ عن حادث',
    updated: 'محدّث',
    diperbarui: 'محدّث',
    last_mile_minus_return_from_last_mile:
      'الميل الأخير ناقص الإرجاع من الميل الأخير',
    distribusi_akhir_dikurangi_retur_distribusi_akhir:
      'الميل الأخير ناقص الإرجاع من الميل الأخير',
    discarded: 'المتلف',
    distribution: 'التوزيع',
    distribusi: 'التوزيع',
    acceptance: 'الاستلام',
    return_acceptance: 'استلام الإرجاع',
    penerimaan_retur: 'استلام الإرجاع',
    remaining_stock: 'المخزون المتبقي',
    sisa_stock: 'المخزون المتبقي',
    return_in_distribution: 'الإرجاع في التوزيع',
    retur_distribusi: 'الإرجاع في التوزيع',
    cancelled_not_match: 'ملغى، غير مطابق',
    dibatalkan_tidak_sesuai: 'ملغى، غير مطابق',
    not_available_in_smile: 'غير متاح في SMILE',
    tidak_ada_di_smile: 'غير متاح في SMILE',
    not_yet_updated: 'لم يتم التحديث بعد',
    belum_diperbarui: 'لم يتم التحديث بعد',
    ads_leaks: 'تسرب ADS',
    ads_bocor: 'تسرب ADS',
    center_allocation: 'تخصيص مركزي',
    covid19_center_allocation: 'تخصيص مركزي COVID19',
    alokasi_pusat_covid19: 'تخصيص مركزي COVID19',
    moved_to_routine_bias: 'نُقل إلى الروتيني/BIAS',
    dipindahkan_ke_rutin_bias: 'نُقل إلى الروتيني/BIAS',
    moved_from_bias: 'نُقل من BIAS',
    dipindahkan_dari_bias: 'نُقل من BIAS',
    moved_from_ori: 'نُقل من ORI',
    dipindahkan_dari_ori: 'نُقل من ORI',
    moved_from_routine: 'نُقل من الروتيني',
    dipindahkan_dari_rutin: 'نُقل من الروتيني',
    moved_to_ori_bias: 'نُقل إلى ORI/BIAS',
    dipindahkan_ke_ori_bias: 'نُقل إلى ORI/BIAS',
    initial_stock_input: 'إدخال المخزون الأولي',
    expired_ed: 'منتهي الصلاحية/ED',
    direct_purchase: 'شراء مباشر',
    retur_dalam_gedung: 'إرجاع داخل المبنى',
    wrong_batch_ed_order_received: 'دفعة/ED خاطئة للطلب المستلم',
    salah_batch_ed_pesanan_diterima: 'دفعة/ED خاطئة للطلب المستلم',
    moh_sampling_test_prepare_minutes: 'اختبار عينات وزارة الصحة (إعداد محضر)',
    uji_sampling_kemenkes_siapkan_berita_acara:
      'اختبار عينات وزارة الصحة (إعداد محضر)',
    missing_prepare_document: 'مفقود (إعداد محضر)',
    hilang_siapkan_berita_acara: 'مفقود (إعداد محضر)',
    defective_product: 'منتج معيب',
    cacat_produk: 'منتج معيب',
    international_funding: 'تمويل دولي',
    penarikan: 'استدعاء',
    last_mile: 'الميل الأخير',
    distribusi_akhir: 'الميل الأخير',
    relocation_between_program: 'نقل بين البرامج',
    relokasi_antar_program: 'نقل بين البرامج',
    return_from_last_mile: 'إرجاع من الميل الأخير',
    retur_distribusi_akhir: 'إرجاع من الميل الأخير',
    reduce_stock: 'تخفيض المخزون',
    vaksin_hilang_siapkan_berita_acara:
      'مفقود (إعداد محضر)',
    // Hierarki limbah WMS
    anorganik: 'غير عضوية',
    inorganic: 'غير عضوية',
    antimikroba_antibiotik: 'مضادات الميكروبات/المضادات الحيوية',
    antimicrobial_antibiotic: 'مضادات الميكروبات/المضادات الحيوية',
    domestic: 'منزلية',
    domestik: 'منزلية',
    elektronik_aki_baterai_bekas: 'بطاريات ومراكم إلكترونية مستعملة',
    used_electronic_batteries_accumulators: 'بطاريات ومراكم إلكترونية مستعملة',
    elektronik_lampu_tl: 'مصابيح فلورية',
    electronic_tl_lamps: 'مصابيح فلورية',
    elektronik: 'إلكترونية',
    electronic: 'إلكترونية',
    farmasi: 'صيدلانية',
    pharmaceutical: 'صيدلانية',
    hasil_sterilisasi_disinfeksi: 'مخلفات التعقيم/التطهير',
    sterilization_disinfection_residue: 'مخلفات التعقيم/التطهير',
    infeksius_non_plastik: 'معدية غير بلاستيكية',
    infectious_non_plastic: 'معدية غير بلاستيكية',
    infeksius_plastik: 'معدية بلاستيكية',
    infectious_plastic: 'معدية بلاستيكية',
    infeksius: 'معدية',
    infectious: 'معدية',
    kertas: 'ورق',
    paper: 'ورق',
    kimia: 'كيميائية',
    chemical: 'كيميائية',
    klinis_medis: 'سريرية/طبية',
    clinical_medical: 'سريرية/طبية',
    kontainer_bertekanan_b3: 'حاويات مضغوطة (B3)',
    pressurized_containers_b3: 'حاويات مضغوطة (B3)',
    limbah_b3: 'نفايات خطرة وسامة (B3)',
    hazardous_and_toxic_waste_b3: 'نفايات خطرة وسامة (B3)',
    logam_berat: 'معادن ثقيلة',
    heavy_metal: 'معادن ثقيلة',
    lumpur_ipal: 'حمأة محطة معالجة المياه',
    wwtp_sludge: 'حمأة محطة معالجة المياه',
    logam: 'معدن',
    metal: 'معدن',
    non_infeksius: 'غير معدية',
    non_infectious: 'غير معدية',
    oli: 'زيت مستعمل',
    used_oil: 'زيت مستعمل',
    organik: 'عضوية',
    organic: 'عضوية',
    patologi: 'باثولوجية',
    pathological: 'باثولوجية',
    plastik: 'بلاستيك',
    plastic: 'بلاستيك',
    radioaktif: 'مشعة',
    radioactive: 'مشعة',
    residu_insinerasi: 'مخلفات الحرق',
    incineration_residue: 'مخلفات الحرق',
    sisa_makanan: 'بقايا الطعام',
    food_scraps: 'بقايا الطعام',
    sitotoksis: 'سامة للخلايا',
    cytotoxic: 'سامة للخلايا',
    tajam: 'أدوات حادة',
    sharps: 'أدوات حادة',
    // Tipe order
    central_distribution: 'التوزيع المركزي',
    extermination: 'إتلاف',
    empty: '-',
    // Tag entitas (fasilitas kesehatan, mitra limbah)
    main_supplier: 'المورّد الرئيسي',
    producer: 'المنتِج',
    ministry_of_health: 'وزارة الصحة',
    provincial_health_office: 'مديرية الصحة في المحافظة',
    city_district_health_office: 'مكتب الصحة في المدينة/المنطقة',
    community_health_center: 'المركز الصحي',
    sub_community_health_center: 'المركز الصحي الفرعي',
    village_community_health_center: 'المركز الصحي القروي',
    community_health_post: 'نقطة الرعاية الصحية المجتمعية',
    in_building: 'داخل المبنى',
    hospital: 'مستشفى',
    clinic: 'عيادة',
    tb_clinic: 'عيادة السل',
    hiv_clinic: 'عيادة فيروس العوز المناعي البشري',
    school: 'مدرسة',
    independent_midwife: 'قابلة مستقلة',
    independent_practice_doctor: 'طبيب ممارسة خاصة',
    mass_vaccination: 'التطعيم الجماعي',
    central_vaccine_warehouse: 'مستودع اللقاحات المركزي',
    central_pharmacy_installation: 'المستودع الصيدلاني المركزي',
    military: 'الجيش',
    police: 'الشرطة',
    intelligence_agency: 'جهاز الاستخبارات',
    emergency_department: 'قسم الطوارئ',
    pharmacy_room: 'غرفة الصيدلية',
    laboratory: 'مختبر',
    village: 'قرية',
    village_malaria_officer: 'عامل الملاريا في القرية',
    port_health_office: 'مكتب صحة الموانئ',
    immunization_room: 'غرفة التحصين',
    transporter: 'ناقل النفايات',
    treatment: 'معالجة النفايات',
    recycle: 'إعادة التدوير',
    government_waste_transporter: 'ناقل النفايات الحكومي',
    specialized_transporter: 'ناقل متخصص',
    residential_areas: 'المناطق السكنية',
    workplaces: 'أماكن العمل',
    recreational_areas: 'المناطق الترفيهية',
    public_facilities: 'المرافق العامة',
    other_ministries_agencies: 'الوزارات والهيئات الأخرى',
    // Alasan laporan kejadian (event report)
    receive_from_central: 'استلام من المستوى المركزي',
    receipt_from_province: 'استلام من المحافظة',
    receipt_from_biofarma_hub: 'استلام من مركز Biofarma',
    receipt_from_others: 'استلام من جهات أخرى',
    received_from_tni: 'استلام من الجيش (TNI)',
    received_from_polri: 'استلام من الشرطة (POLRI)',
    received_from_bin: 'استلام من جهاز الاستخبارات (BIN)',
    received_from_others: 'استلام من جهات أخرى',
    different_batch_than_received: 'دفعة مختلفة عن المستلمة',
    different_dose_than_received: 'جرعة مختلفة عن المستلمة',
    different_expiry_date_than_received: 'تاريخ انتهاء صلاحية مختلف عن المستلم',
    not_yet_entered_in_smile: 'لم يُدخل بعد في SMILE',
    // Sumber anggaran
    apbn: 'ميزانية الدولة (APBN)',
    apbd: 'الميزانية الإقليمية (APBD)',
    apbd_i: 'ميزانية المحافظة (APBD-I)',
    apbd_ii: 'ميزانية المنطقة أو المدينة (APBD-II)',
    dak: 'الصندوق المخصص (DAK)',
    dau: 'الصندوق العام المخصص (DAU)',
    dau_sg: 'الصندوق العام المخصص - منحة محددة (DAU-SG)',
    jkn: 'التأمين الصحي الوطني (JKN)',
    kapitasi: 'الدفع حسب عدد المسجلين (Kapitasi)',
    non_kapitasi: 'غير الدفع حسب عدد المسجلين (Non Kapitasi)',
    global_fund: 'الصندوق العالمي',
    hibah_global_fund: 'منحة - الصندوق العالمي',
    hibah_usaid: 'منحة - USAID',
    hibah_uea_uni_emirat_arab: 'منحة - الإمارات العربية المتحدة',
    hibah_yki: 'منحة - YKI',
    hibah_tb_reach: 'منحة - TB REACH',
    hibah_tb_care: 'منحة - TB CARE',
    badan_nasional_penanggulangan_bencana:
      'الوكالة الوطنية لإدارة الكوارث (BNPB)',
    anggaran_operational_rumah_sakit: 'ميزانية تشغيل المستشفى',
    // Tipe manufaktur dan subtipe material
    vaksin: 'لقاح',
    vaccine: 'لقاح',
    kulkas: 'ثلاجة اللقاحات',
    logger: 'مسجّل درجة الحرارة',
    gudang: 'مستودع',
    asset: 'أصل',
    diluents: 'المذيبات',
    injection_device: 'أدوات الحقن',
    storage_box: 'صندوق التخزين',
    vaccine_vial_set: 'طقم قوارير اللقاح',
    reagen: 'كاشف مخبري',
    cleanser: 'مادة تنظيف',
    lyse: 'محلول التحلّل (Lyse)',
    thermal_paper: 'ورق حراري',
    tuberkulin: 'التوبركولين',
  },
}
export function getLocalizedActivityName<T>(
  name: T,
  language?: string | null
): T | string {
  if (typeof name !== 'string' || !name) return name
  const dictionary = ACTIVITY_NAMES[baseLanguage(language)]
  if (!dictionary) return name
  return dictionary[normalizeLabel(name)] ?? name
}

/**
 * Nama master data dari DB: aktivitas dulu, lalu tipe/alasan transaksi,
 * sumber anggaran, dst. Kalau tidak dikenal, nama asli dikembalikan.
 */
export function getLocalizedMasterName<T>(
  name: T,
  language?: string | null
): T | string {
  if (typeof name !== 'string' || !name) return name
  const lang = baseLanguage(language)
  const key = normalizeLabel(name)
  return ACTIVITY_NAMES[lang]?.[key] ?? MASTER_NAMES[lang]?.[key] ?? name
}

/**
 * Nama gabungan seperti `Domestic - Inorganic - Metal` (hierarki limbah WMS):
 * tiap bagian diterjemahkan sendiri.
 */
export function getLocalizedCompositeName<T>(
  name: T,
  language?: string | null
): T | string {
  if (typeof name !== 'string' || !name) return name
  const whole = getLocalizedMasterName(name, language)
  if (whole !== name) return whole
  return name
    .split(' - ')
    .map((part) => getLocalizedMasterName(part, language))
    .join(' - ')
}

/**
 * formatOptionLabel bawaan ReactSelect: label opsi yang cocok dengan nama
 * master data (aktivitas, tipe/alasan transaksi, sumber anggaran, ...)
 * ditampilkan versi bahasa aktif. Nilai opsi tidak berubah.
 */
export function localizeOptionLabel(
  option: { label?: unknown } | null | undefined,
  language?: string | null
) {
  const label = option?.label
  return typeof label === 'string'
    ? getLocalizedMasterName(label, language)
    : (label as any)
}
