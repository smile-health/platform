# Glosarium Hindi SMILE Health

Acuan istilah untuk web, backend, dan mobile. Kode bahasa `hi` (browser `hi-IN`), aksara Devanagari. Sumber istilah: materi
berbahasa Hindi dari MoHFW India (Universal Immunization Programme, buku pegangan cold chain handler), eVIN/U-WIN, WHO dan
UNICEF India, serta aturan limbah biomedis India (जैव-चिकित्सा अपशिष्ट प्रबंधन नियम).

## Aturan gaya

- Hindi baku yang mudah dipahami petugas kesehatan. Pilih kata yang dipakai sehari-hari di gudang vaksin, bukan padanan
  Sanskerta yang langka. Istilah teknis Inggris yang lazim ditulis dalam Devanagari (स्टॉक, बैच, वायल, कोल्ड चेन, डैशबोर्ड).
- Sapaan आप, perintah memakai bentuk hormat 〜करें: सहेजें, जोड़ें, चुनें. Jangan memakai तुम, करो, atau कीजिए.
- Tombol: kata kerja (ऑर्डर बनाएँ). Judul, menu, dan kolom: kata benda ringkas (ऑर्डर सूची), tanpa tanda titik.
- Kalimat diakhiri danda `।`, bukan titik. Tanda lain memakai bentuk Latin: `,` `:` `;` `?` `!` `( )`. Tidak ada spasi sebelum `।`.
  Kutipan di dalam teks memakai “ ”.
- Placeholder isian: 〜दर्ज करें / 〜चुनें. Wajib isi: {{field}} आवश्यक है।
- Pesan sukses: ऑर्डर सफलतापूर्वक बनाया गया। Pesan gagal: ऑर्डर नहीं बनाया जा सका। Konfirmasi: क्या आप यह ऑर्डर हटाना चाहते हैं?
- Jenis kata: placeholder tidak diketahui jenis kelaminnya, jadi pakai susunan yang netral ({{name}} को हटाएँ) atau bentuk maskulin.
  Kata benda pinjaman: ऑर्डर, स्टॉक, बैच, डेटा, बैग, प्रोग्राम maskulin; वायल, सूची, सामग्री, सिरिंज, रिपोर्ट, फ़ाइल feminin.
- Angka selalu digit Latin (1,000; 25 दिसंबर 2026), tidak pernah ०-९. Angka yang diformat aplikasi memakai pengelompokan India
  bawaan `Intl` (12,34,567).
- Ejaan: nukta dipakai untuk ज़ dan फ़ pada kata pinjaman (ज़िला, फ़ाइल, फ़ोन, फ़िल्टर, फ़्रीज़र, ज़रूरी) serta ड़ dan ढ़; tidak dipakai
  untuk क, ख, ग (खराब, खतरनाक). Nasal memakai anusvara (संपर्क, अंतिम, संस्था). Chandrabindu dipertahankan (हाँ, गाँव, यहाँ, माँग,
  जाँच, हटाएँ, बनाएँ, इकाइयाँ). Bentuk यी/ये: गई, गए, चाहिए, नई. Teks disimpan dalam Unicode NFC.
- Placeholder (`{{name}}`, `{field}`), tag HTML, `\n`, dan struktur ICU (`{count, plural, one {…} other {…}}`) tidak boleh berubah.
  CLDR Hindi hanya punya `one` (0 dan 1) dan `other`, sama dengan key `_one` dan `_other` yang ada di `en`.
- Tidak diterjemahkan (tetap Latin): SMILE, WMS, BPOM, PQS, KFA, ASIK, SatuSehat, GPS, ID, SKU, NIB, NIK, IoT, QR, HIV, Excel, PDF, nama
  provinsi/fasilitas/merek, satuan (°C, ml, kg).
- Akronim program nasional ditaruh dalam kurung setelah terjemahan: विद्यालय टीकाकरण माह (BIAS).
- Tombol, tab, dan kolom tabel sependek mungkin; tidak lebih panjang daripada versi `ru`.

## Organisasi dan wilayah

| Inggris | Indonesia | Hindi |
|---|---|---|
| Entity | Entitas | संस्था (jamak: संस्थाएँ) |
| Entity tag | Tag entitas | संस्था टैग |
| Health facility / Healthcare facility | Faskes | स्वास्थ्य सुविधा |
| Community health center | Puskesmas | सामुदायिक स्वास्थ्य केंद्र (Puskesmas) |
| Sub-community health center | Pustu | उप-स्वास्थ्य केंद्र (Pustu) |
| Community health post | Posyandu | सामुदायिक स्वास्थ्य पोस्ट (Posyandu) |
| Hospital / Clinic | RS / Klinik | अस्पताल / क्लिनिक |
| Ministry of Health | Kemenkes | स्वास्थ्य मंत्रालय |
| Provincial Health Office | Dinkes Provinsi | प्रांतीय स्वास्थ्य कार्यालय |
| City/District Health Office | Dinkes Kab/Kota | ज़िला/शहर स्वास्थ्य कार्यालय |
| Port Health Office | KKP | बंदरगाह स्वास्थ्य कार्यालय |
| Province | Provinsi | प्रांत |
| Regency / City / District | Kabupaten / Kota | ज़िला / शहर (gabungan: ज़िला/शहर) |
| Sub-district | Kecamatan | उप-ज़िला |
| Village | Desa/Kelurahan | गाँव |
| Vendor / Sender (pengirim order) | Penyedia | आपूर्तिकर्ता |
| Supplier (vendor aset, perusahaan) | Pemasok | सप्लायर |
| Customer / Receiver (penerima order) | Pelanggan | प्राप्तकर्ता |
| Third party | Pihak ketiga | तृतीय पक्ष |
| Manufacturer | Manufaktur | निर्माता |
| User / Role | Pengguna / Peran | उपयोगकर्ता / भूमिका |
| Program | Program | कार्यक्रम |
| Activity | Kegiatan | गतिविधि |
| PIC / Person in charge | Penanggung jawab | प्रभारी |

## Logistik dan stok

| Inggris | Indonesia | Hindi |
|---|---|---|
| Material | Material | सामग्री |
| Trademark material | Material merek dagang | ब्रांड सामग्री |
| Product variant / Product template | Varian / templat produk | उत्पाद वैरिएंट / उत्पाद टेम्पलेट |
| Material hierarchy / Parent / Child | Hirarki material | सामग्री पदानुक्रम / मूल सामग्री / उप-सामग्री |
| Companion material | Material pendamping | सहायक सामग्री |
| Batch / Batch number / Batch code | Batch / Nomor batch | बैच / बैच नंबर / बैच नंबर |
| Expiry date (juga label tanggal «Expired», «ED», «Exp.») | Tgl kedaluwarsa | एक्सपायरी तिथि |
| Expired (status) / Near expired | Kedaluwarsa / Hampir kedaluwarsa | एक्सपायर्ड / एक्सपायरी निकट |
| Production date | Tanggal produksi | उत्पादन तिथि |
| Stock | Stok | स्टॉक |
| Stock on hand | Stok tersedia (total) | मौजूदा स्टॉक |
| Available stock | Stok tersedia | उपलब्ध स्टॉक |
| Allocated stock | Stok teralokasi | आवंटित स्टॉक |
| Opening / Closing / Remaining stock | Stok awal / akhir / sisa | प्रारंभिक स्टॉक / अंतिम स्टॉक / शेष स्टॉक |
| In transit | Dalam pengiriman | मार्ग में |
| Low stock / Overstock | Stok menipis / berlebih | कम स्टॉक / अधिक स्टॉक |
| Stock out / Zero stock | Stok habis | स्टॉक समाप्त / शून्य स्टॉक |
| Buffer stock / Buffer | Stok penyangga | बफ़र स्टॉक / बफ़र |
| Min / Max | Min / Maks | न्यूनतम / अधिकतम |
| Stock taking / Stock opname / Stock count | Stok opname | स्टॉक गणना |
| Reconciliation | Rekonsiliasi | मिलान |
| Discrepancy / Difference | Selisih | अंतर |
| Order | Pesanan | ऑर्डर |
| Request (tipe order) | Permintaan | माँग (kata kerja umum "meminta": अनुरोध) |
| Distribution (tipe order) | Distribusi | वितरण |
| Return (tipe order) | Pengembalian | वापसी |
| Central distribution | Distribusi pusat | केंद्रीय वितरण |
| Relocation | Relokasi | स्थानांतरण |
| Pending / Confirmed / Allocated | Tertunda / Dikonfirmasi / Dialokasikan | लंबित / पुष्ट / आवंटित |
| Shipped / Fulfilled / Cancelled | Dikirim / Terpenuhi / Dibatalkan | भेजा गया / पूर्ण / रद्द |
| Draft / Validated / Approved / Rejected | Draf / Tervalidasi / Disetujui / Ditolak | ड्राफ़्ट / सत्यापित / स्वीकृत / अस्वीकृत |
| Transaction | Transaksi | लेनदेन |
| Issue | Pengeluaran | निर्गम |
| Receive / Receipt | Penerimaan | प्राप्ति (tombol: प्राप्त करें) |
| Ship / Shipment / Delivery | Pengiriman | प्रेषण (tombol: भेजें) |
| Allocate / Allocation | Alokasi | आवंटन (tombol: आवंटित करें) |
| Add stock / Remove stock | Tambah stok / Kurangi stok | स्टॉक जोड़ें / स्टॉक घटाएँ |
| Transfer stock | Transfer stok | स्टॉक ट्रांसफ़र |
| Consumption | Konsumsi | खपत |
| Last mile (distribusi akhir) | Distribusi akhir | अंतिम छोर वितरण |
| Discard (pembuangan) | Pembuangan | डिस्कार्ड |
| Cancellation of discard | Pembatalan pembuangan | डिस्कार्ड रद्दीकरण |
| Disposal / Extermination (pemusnahan) | Pemusnahan | निपटान |
| Self disposal | Pemusnahan mandiri | स्व-निपटान |
| Disposal instruction | Instruksi pemusnahan | निपटान निर्देश |
| Disposal shipment | Pengiriman pemusnahan | निपटान प्रेषण |
| Delivery order (DO) | Surat jalan | डिलीवरी ऑर्डर (DO) |
| Handover report (BAST) | Berita acara serah terima | हस्तांतरण रिपोर्ट (BAST) |
| Minutes / Report document (berita acara) | Berita acara | आधिकारिक रिपोर्ट |
| Packing slip | Packing slip | पैकिंग स्लिप |
| Budget source / Budget year | Sumber anggaran / Tahun anggaran | बजट स्रोत / बजट वर्ष |
| Lead time | Waktu tunggu | लीड टाइम |
| Annual needs / commitment / realization | Kebutuhan / Komitmen / Realisasi tahunan | वार्षिक आवश्यकता / वार्षिक प्रतिबद्धता / उपलब्धि |
| Contract | Kontrak | अनुबंध |
| Annual planning / Microplanning | Perencanaan tahunan | वार्षिक योजना / माइक्रोप्लानिंग |
| Unit (satuan) | Satuan | इकाई |
| Unit of distribution / consumption | Satuan distribusi / pemberian | वितरण इकाई / खपत इकाई |
| Pieces per unit | Isi per kemasan | प्रति इकाई नग |
| Dose / Vial / Ampoule | Dosis / Vial / Ampul | खुराक / वायल / एम्प्यूल |
| Broken / Damaged / Frozen | Pecah / Rusak / Beku | टूटा हुआ / क्षतिग्रस्त / जमा हुआ |
| Recommendation | Rekomendasi | अनुशंसा |

## Imunisasi dan rantai dingin

| Inggris | Indonesia | Hindi |
|---|---|---|
| Vaccine | Vaksin | वैक्सीन |
| Immunization / Vaccination | Imunisasi / Vaksinasi | टीकाकरण |
| Routine immunization | Rutin | नियमित टीकाकरण (pendek: नियमित) |
| Booster | Booster | बूस्टर |
| Outbreak | Wabah | प्रकोप |
| Outbreak response immunization | ORI | प्रकोप प्रतिक्रिया टीकाकरण (ORI) |
| Campaign | Kampanye | अभियान |
| School immunization month | BIAS | विद्यालय टीकाकरण माह (BIAS) |
| Vaccine-preventable diseases | PD3I | वैक्सीन से रोके जा सकने वाले रोग (VPD) |
| Adverse event following immunization | KIPI | टीकाकरण के बाद प्रतिकूल घटना (AEFI) |
| Vaccine vial monitor (VVM) | VVM | वैक्सीन वायल मॉनिटर (VVM) |
| Open vial / Closed vial | Vial terbuka / tertutup | खुली वायल / बंद वायल |
| Diluent | Pelarut | डाइल्यूएंट |
| AD syringe (ADS) | ADS | AD सिरिंज (ADS) |
| Syringe / Dropper | Alat suntik / Pipet tetes | सिरिंज / ड्रॉपर |
| Safety box | Safety box | सेफ़्टी बॉक्स |
| Coverage / Target | Cakupan / Sasaran | कवरेज / लक्ष्य (orang: लक्षित लाभार्थी) |
| Target group | Kelompok sasaran | लक्षित समूह |
| Index of use / Wastage | Indeks pemakaian / Wastage | उपयोग सूचकांक / वेस्टेज |
| Surviving infant | Bayi bertahan hidup | जीवित शिशु |
| Under two years | Baduta | 2 वर्ष से कम आयु के बच्चे |
| Women of reproductive age | WUS | प्रजनन आयु की महिलाएँ (WUS) |
| Vaccinator | Vaksinator | टीकाकर्मी |
| Pre-/Post-exposure prophylaxis | PrEP / PEP | संपर्क-पूर्व रोकथाम (PrEP) / संपर्क-पश्चात रोकथाम (PEP) |
| Cold chain / equipment (CCE) | Rantai dingin / CCE | कोल्ड चेन / कोल्ड चेन उपकरण (CCE) |
| Cold storage | Cold storage | कोल्ड स्टोरेज (kapasitas: कोल्ड स्टोरेज क्षमता) |
| Refrigerator / Freezer | Kulkas / Freezer | रेफ़्रिजरेटर / फ़्रीज़र |
| Cold room / Freezer room | Cold room / Freezer room | कोल्ड रूम / फ़्रीज़र रूम |
| Gross / Net capacity | Kapasitas kotor / bersih | सकल क्षमता / शुद्ध क्षमता |
| Temperature monitoring / excursion | Pemantauan suhu / Ekskursi suhu | तापमान निगरानी / तापमान विचलन |
| Temperature logger | Logger | तापमान लॉगर |
| RTMD | RTMD | रिमोट तापमान निगरानी उपकरण (RTMD) |
| Asset / Asset inventory | Aset / Inventaris aset | परिसंपत्ति / परिसंपत्ति इन्वेंटरी |
| Asset model / type | Model / Tipe aset | परिसंपत्ति मॉडल / परिसंपत्ति प्रकार |
| Working status / Functional / Not functional | Status fungsi | कार्य स्थिति / चालू / खराब |
| Maintenance / Calibration / Repair | Pemeliharaan / Kalibrasi / Perbaikan | रखरखाव / कैलिब्रेशन / मरम्मत |
| Warranty | Garansi | वारंटी |
| Online / Offline | Online / Offline | ऑनलाइन / ऑफ़लाइन |
| Patient / Beneficiary | Pasien / Penerima manfaat | रोगी / लाभार्थी |
| Rabies / Dengue / Tuberculosis / HIV / Malaria | | रेबीज़ / डेंगू / टीबी / HIV / मलेरिया |

## Limbah medis (WMS)

| Inggris | Indonesia | Hindi |
|---|---|---|
| Waste management | Pengelolaan limbah | अपशिष्ट प्रबंधन |
| Medical waste | Limbah medis | चिकित्सा अपशिष्ट |
| Hazardous and toxic waste (B3) | Limbah B3 | खतरनाक अपशिष्ट (B3) |
| Domestic waste | Limbah domestik | घरेलू अपशिष्ट |
| Waste type / group / characteristic | Jenis / Kelompok / Karakteristik | अपशिष्ट प्रकार / अपशिष्ट समूह / अपशिष्ट विशेषता |
| Waste classification / specification | Klasifikasi / Spesifikasi | अपशिष्ट वर्गीकरण / अपशिष्ट विनिर्देश |
| Waste source | Sumber limbah | अपशिष्ट स्रोत |
| Waste bag | Kantong limbah | अपशिष्ट बैग |
| Infectious / Non-infectious | Infeksius / Non infeksius | संक्रामक / असंक्रामक |
| Sharps / Pathological | Tajam / Patologi | नुकीली वस्तुएँ / पैथोलॉजिकल |
| Pharmaceutical / Chemical / Cytotoxic | Farmasi / Kimia / Sitotoksis | औषधीय / रासायनिक / साइटोटॉक्सिक |
| Transporter / Transport | Pengangkut | परिवहनकर्ता / परिवहन |
| Specialized transporter | Pengangkut khusus | विशेष परिवहनकर्ता |
| Treatment (limbah) | Pengolahan / Pengolah | उपचार / उपचारकर्ता |
| Landfill | Penimbusan / Penimbus | लैंडफ़िल / लैंडफ़िल संचालक |
| Recycler / Recycling | Pemanfaat | पुनर्चक्रणकर्ता / पुनर्चक्रण |
| Residue | Residu | अवशेष |
| Waste bank | Bank sampah | कचरा बैंक |
| Incineration / Autoclave / Sterilization | Insinerasi / Autoklaf / Sterilisasi | भस्मीकरण / ऑटोक्लेव / स्टरलाइज़ेशन |
| Temporary storage / Storage | TPS / Penyimpanan | अस्थायी भंडारण / भंडारण |
| Manifest | Manifes | मैनिफ़ेस्ट |
| Logbook | Logbook | लॉगबुक |
| Partnership / Partner | Kerja sama / Mitra | साझेदारी / साझेदार |
| Scale / Weighing / Manual weighing | Timbangan / Timbang / Timbang manual | तौल मशीन / तौल / मैन्युअल तौल |
| Waste generation (timbulan) | Timbulan | उत्पन्न अपशिष्ट |
| Handover | Serah terima | हस्तांतरण |
| Driver / Vehicle / Vehicle number | Sopir / Kendaraan / Nomor kendaraan | चालक / वाहन / वाहन नंबर |

## Umum

| Inggris | Hindi |
|---|---|
| Dashboard | डैशबोर्ड |
| Settings / Global settings | सेटिंग्स / वैश्विक सेटिंग्स |
| Save / Cancel / Back / Next / Submit / Close | सहेजें / रद्द करें / वापस / आगे / सबमिट करें / बंद करें |
| Add / Create / Edit / Delete / Remove | जोड़ें / बनाएँ / संपादित करें / हटाएँ / हटाएँ |
| Update (tombol / hasil) | अपडेट करें / अपडेट किया गया |
| Search / Filter / Reset / Apply | खोजें / फ़िल्टर / रीसेट करें / लागू करें |
| Export / Import / Download / Upload | एक्सपोर्ट / इंपोर्ट / डाउनलोड / अपलोड (tombol panjang: + करें) |
| List / Detail / View detail | सूची / विवरण / विवरण देखें |
| Active / Inactive | सक्रिय / निष्क्रिय |
| Activate / Deactivate | सक्रिय करें / निष्क्रिय करें |
| Created by / Created at / Updated by / Updated at | बनाने वाला / बनाने का समय / अपडेट करने वाला / अपडेट का समय |
| Yes / No | हाँ / नहीं |
| All | सभी |
| No data | कोई डेटा नहीं |
| Log in / Log out / Password / Username | लॉग इन / लॉग आउट / पासवर्ड / उपयोगकर्ता नाम |
| Notification | सूचना |
| Quantity / Qty | मात्रा |
| Reason / Comment / Note | कारण / टिप्पणी / नोट |
| Status / Type / Name / Description | स्थिति / प्रकार / नाम / विवरण |
| Address / Phone number / Email | पता / फ़ोन नंबर / ईमेल |
| Number / Code / Date / Time | नंबर / कोड / तिथि / समय |
| Total / Average / Percentage | कुल / औसत / प्रतिशत |
| Region / Location | क्षेत्र / स्थान |
| From / To (tanggal) | से / तक |
| Start date / End date | प्रारंभ तिथि / समाप्ति तिथि |
| Period / Daily / Weekly / Monthly / Yearly | अवधि / दैनिक / साप्ताहिक / मासिक / वार्षिक |
| Male / Female | पुरुष / महिला |
