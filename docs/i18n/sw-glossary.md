# Glosarium Swahili SMILE Health

Acuan istilah untuk web, backend, dan mobile. Kode bahasa `sw` (browser `sw-KE`), nama di pemilih bahasa: Kiswahili.
Ragam yang dipakai adalah Kiswahili sanifu yang dipahami di Tanzania dan Kenya. Rujukan istilah: Wizara ya Afya
(Tanzania dan Kenya), TMDA, serta bahan WHO dan UNICEF berbahasa Swahili (chanjo, mnyororo baridi, mlipuko, taka hatarishi).
Istilah bertanda (T) belum punya padanan mapan atau berbeda antara Tanzania dan Kenya, jadi perlu ditinjau penutur asli.

## Aturan gaya

- Label, judul, tombol, dan kolom: ringkas, huruf besar hanya di awal (Orodha ya maagizo, bukan Orodha Ya Maagizo). Tanpa titik.
- Tombol memakai kata kerja perintah tunggal: Hifadhi, Ongeza, Futa, Unda agizo. Judul halaman boleh memakai bentuk yang sama.
- Kalimat dan pesan: sopan dan langsung, sapaan tunggal (u-), diakhiri titik. Permintaan: "Tafadhali ...". Jangan memakai "wewe".
- Placeholder isian: "Weka ..." / "Chagua ...". Pesan validasi: "Tafadhali weka ..." / "Tafadhali chagua ...".
- Kesesuaian kelas kata wajib benar: agizo limeundwa, muamala umefutwa, taasisi imehifadhiwa, kifaa kimesajiliwa,
  mtumiaji ameongezwa, akiba imesasishwa, taka zimepokelewa, programu imewekwa, shughuli imefutwa.
- Kalau subjeknya placeholder, hindari awalan kelas kata: "Lazima ujaze {{field}}", "Thamani ya {{field}} si sahihi",
  bukan "{{field}} inahitajika".
- Status yang berdiri sendiri memakai awalan i-: Imeidhinishwa, Imetumwa, Imeghairiwa.
- Pesan sukses: "Agizo limeundwa." Pesan gagal: "Imeshindikana kuunda agizo." Konfirmasi: "Ungependa kufuta agizo hili?"
- Kata "namba" dipakai, bukan "nambari". Bentuk jamak CLDR hanya `one` dan `other`, dan kedua cabang selalu diisi.
- Angka memakai digit Latin (1,000.5). Tanggal: 25 Desemba 2026. Rentang memakai tanda hubung atau "hadi".
- Placeholder (`{{name}}`, `{field}`), tag HTML, `\n`, dan struktur ICU (`{count, plural, one {…} other {…}}`) tidak boleh berubah.
- Tidak diterjemahkan: SMILE, WMS, BPOM, PQS, KFA, ASIK, SatuSehat, GPS, ID, SKU, NIB, NIK, IoT, nama
  provinsi, fasilitas, dan merek. QR code → msimbo wa QR.
- Akronim program nasional ditaruh dalam kurung setelah terjemahan: Mwezi wa chanjo shuleni (BIAS).

## Organisasi dan wilayah

| Inggris | Indonesia | Swahili |
|---|---|---|
| Entity | Entitas | Taasisi |
| Entity tag | Tag entitas | Lebo ya taasisi |
| Health facility / Healthcare facility | Faskes | Kituo cha huduma za afya (jamak: vituo vya huduma za afya) |
| Community health center | Puskesmas | Kituo cha afya (Puskesmas) |
| Sub-community health center | Pustu | Zahanati (Pustu) |
| Community health post | Posyandu | Kituo cha afya ya jamii (Posyandu) |
| Hospital / Clinic | RS / Klinik | Hospitali / Kliniki |
| Ministry of Health | Kemenkes | Wizara ya Afya |
| Provincial Health Office | Dinkes Provinsi | Ofisi ya Afya ya Mkoa |
| City/District Health Office | Dinkes Kab/Kota | Ofisi ya Afya ya Wilaya/Jiji |
| Port Health Office | KKP | Ofisi ya Afya Bandarini |
| Province | Provinsi | Mkoa |
| Regency / City / District | Kabupaten / Kota | Wilaya / Jiji (gabungan: Wilaya/Jiji) |
| Sub-district | Kecamatan | Tarafa (T) |
| Village | Desa/Kelurahan | Kijiji |
| Vendor / Sender (pengirim order) | Penyedia | Msambazaji |
| Supplier (vendor aset, perusahaan) | Pemasok | Muuzaji |
| Customer / Receiver (penerima order) | Pelanggan | Mpokeaji |
| Third party | Pihak ketiga | Mtoa huduma wa nje (T) |
| Manufacturer | Manufaktur | Mtengenezaji |
| User / Role | Pengguna / Peran | Mtumiaji / Jukumu |
| Super admin / Admin | | Msimamizi mkuu / Msimamizi |
| Manager / Operator | | Meneja / Opereta |
| Program | Program | Programu |
| Activity | Kegiatan | Shughuli |
| PIC / Person in charge | Penanggung jawab | Mhusika |

## Logistik dan stok

| Inggris | Indonesia | Swahili |
|---|---|---|
| Material / Item | Material | Bidhaa |
| Trademark material | Material merek dagang | Bidhaa yenye chapa |
| Product template / variant | Template / varian produk | Kiolezo cha bidhaa / Aina mahususi ya bidhaa |
| Material hierarchy / Parent / Child | Hirarki material | Ngazi za bidhaa / Bidhaa kuu / Bidhaa ndogo |
| Batch / Batch number | Batch / Nomor batch | Bechi / Namba ya bechi (T; TMDA juga memakai «toleo») |
| Expiry date (juga label tanggal «Expired», «ED», «Exp.») | Tgl kedaluwarsa | Mwisho wa matumizi (dalam kalimat: tarehe ya mwisho wa matumizi) |
| Expired (status) / Near expired | Kedaluwarsa / Hampir kedaluwarsa | Muda umeisha / Karibu kuisha muda (sifat: iliyoisha muda) |
| Production date | Tanggal produksi | Tarehe ya kutengenezwa |
| Stock | Stok | Akiba |
| Stock on hand | Stok tersedia (total) | Akiba iliyopo |
| Available stock | Stok tersedia | Akiba inayopatikana |
| Allocated stock | Stok teralokasi | Akiba iliyotengwa |
| Opening / Closing / Remaining stock | Stok awal / akhir / sisa | Akiba ya mwanzo / Akiba ya mwisho / Akiba iliyobaki |
| In transit | Dalam pengiriman | Njiani |
| Low stock / Overstock | Stok menipis / berlebih | Akiba ndogo / Akiba iliyozidi |
| Stock out / Zero stock | Stok habis | Akiba imeisha / Akiba sifuri |
| Buffer stock / Buffer | Stok penyangga | Akiba ya tahadhari (T) |
| Min / Max | Min / Maks | Kiwango cha chini / Kiwango cha juu (kolom sempit: Chini / Juu) |
| Stock taking / Stock opname / Stock count | Stok opname | Hesabu ya akiba |
| Reconciliation | Rekonsiliasi | Ulinganisho |
| Discrepancy / Difference | Selisih | Tofauti |
| Order | Pesanan | Agizo (jamak: maagizo) |
| Request (tipe order) | Permintaan | Ombi |
| Distribution (tipe order) | Distribusi | Usambazaji |
| Return (tipe order) | Pengembalian | Urejeshaji |
| Central distribution | Distribusi pusat | Usambazaji wa kitaifa |
| Relocation | Relokasi | Uhamisho |
| Pending / Confirmed / Allocated | Tertunda / Dikonfirmasi / Dialokasikan | Inasubiri / Imethibitishwa / Imetengwa |
| Shipped / Fulfilled / Cancelled | Dikirim / Terpenuhi / Dibatalkan | Imetumwa / Imekamilika / Imeghairiwa |
| Draft / Validated / Approved / Rejected | Draf / Tervalidasi / Disetujui / Ditolak | Rasimu / Imehakikiwa / Imeidhinishwa / Imekataliwa |
| Transaction | Transaksi | Muamala (jamak: miamala) |
| Issue | Pengeluaran | Utoaji (verba: toa) |
| Receive / Receipt | Penerimaan | Upokeaji (verba: pokea) |
| Ship / Shipment / Delivery | Pengiriman | Tuma / Usafirishaji / Uwasilishaji |
| Allocate / Allocation | Alokasi | Tenga / Utengaji (rencana tahunan dan anggaran: Mgao) |
| Add stock / Remove stock | Tambah stok / Kurangi stok | Ongeza akiba / Punguza akiba |
| Transfer stock | Transfer stok | Hamisha akiba |
| Consumption | Konsumsi | Matumizi |
| Last mile (distribusi akhir) | Distribusi akhir | Usambazaji wa mwisho (T) |
| Discard (pembuangan, stok jadi tidak layak pakai) | Pembuangan | Utupaji (verba: tupa) |
| Cancellation of discard | Pembatalan pembuangan | Kughairi utupaji |
| Disposal / Extermination (pemusnahan) | Pemusnahan | Uteketezaji (verba: teketeza) |
| Self disposal | Pemusnahan mandiri | Uteketezaji wa ndani (T) |
| Disposal instruction | Instruksi pemusnahan | Maelekezo ya uteketezaji |
| Disposal shipment | Pengiriman pemusnahan | Usafirishaji wa uteketezaji |
| Delivery order (DO) | Surat jalan | Hati ya usafirishaji (DO) |
| Handover report (BAST) | Berita acara serah terima | Hati ya makabidhiano (BAST) |
| Minutes / Report document (berita acara) | Berita acara | Hati rasmi |
| Budget source / Budget year | Sumber anggaran / Tahun anggaran | Chanzo cha bajeti / Mwaka wa bajeti |
| Lead time | Waktu tunggu | Muda wa kusubiri |
| Annual needs / commitment / realization | Kebutuhan / Komitmen / Realisasi tahunan | Mahitaji ya mwaka / Ahadi ya mwaka / Utekelezaji |
| Annual planning / Microplanning | Perencanaan tahunan | Mipango ya mwaka / Mipango midogo (T) |
| Unit of distribution / consumption | Satuan distribusi / pemberian | Kipimo cha usambazaji / Kipimo cha matumizi |
| Unit | Satuan | Kipimo |
| Pieces per unit | Isi per kemasan | Idadi kwa kila kifurushi |
| Dose / Vial / Ampoule | Dosis / Vial / Ampul | Dozi / Kichupa (jamak: vichupa) / Ampuli |
| Broken / Damaged / Frozen | Pecah / Rusak / Beku | Imevunjika / Imeharibika / Imeganda |
| Recommendation | Rekomendasi | Pendekezo |

## Imunisasi dan rantai dingin

| Inggris | Indonesia | Swahili |
|---|---|---|
| Vaccine | Vaksin | Chanjo |
| Immunization / Vaccination | Imunisasi / Vaksinasi | Chanjo (kegiatannya, bila perlu dibedakan dari vaksin: utoaji wa chanjo) |
| Routine immunization | Rutin | Chanjo ya kawaida |
| Outbreak | Wabah | Mlipuko |
| Outbreak response immunization | ORI | Chanjo ya kukabiliana na mlipuko (ORI) |
| Campaign | Kampanye | Kampeni ya chanjo |
| School immunization month | BIAS | Mwezi wa chanjo shuleni (BIAS) |
| Vaccine-preventable diseases | PD3I | Magonjwa yanayozuilika kwa chanjo (PD3I) |
| Adverse event following immunization | KIPI | Athari baada ya chanjo (AEFI) |
| Vaccine vial monitor (VVM) | VVM | Kiashiria cha joto cha kichupa (VVM) |
| Open vial / Closed vial | Vial terbuka / tertutup | Kichupa kilichofunguliwa / Kichupa kisichofunguliwa |
| Diluent | Pelarut | Kiyeyushi (T) |
| AD syringe (ADS) | ADS | Sindano ya ADS |
| Syringe / Dropper | Alat suntik / Pipet tetes | Bomba la sindano / Kidondoshi (T) |
| Safety box | Safety box | Boksi la usalama |
| Coverage / Target | Cakupan / Sasaran | Kiwango cha chanjo (umum: Ufikiaji) / Lengo (orang: Walengwa) |
| Target group | Kelompok sasaran | Kundi lengwa |
| Index of use / Wastage | Indeks pemakaian / Wastage | Kielezo cha matumizi / Upotevu |
| Live births / Surviving infant | Bayi lahir hidup / bertahan hidup | Watoto waliozaliwa hai / Watoto wachanga walio hai |
| Under two years | Baduta | Watoto chini ya miaka 2 |
| Women of reproductive age | WUS | Wanawake wa umri wa kuzaa |
| Vaccinator | Vaksinator | Mchanjaji |
| Cold chain / equipment (CCE) | Rantai dingin / CCE | Mnyororo baridi / Vifaa vya mnyororo baridi (CCE) |
| Cold storage | Cold storage | Hifadhi baridi (kapasitas: Uwezo wa hifadhi baridi) |
| Refrigerator / Freezer | Kulkas / Freezer | Jokofu / Friza |
| Cold room / Freezer room | Cold room / Freezer room | Chumba baridi / Chumba cha kugandisha |
| Temperature | Suhu | Halijoto |
| Temperature monitoring / excursion | Pemantauan suhu / Ekskursi suhu | Ufuatiliaji wa halijoto / Ukiukaji wa halijoto (T) |
| Temperature logger | Logger | Kirekodi halijoto (T) |
| RTMD | RTMD | Kifaa cha kufuatilia halijoto kwa mbali (RTMD) |
| Asset / Asset inventory | Aset / Inventaris aset | Mali / Orodha ya mali |
| Asset model / type | Model / Tipe aset | Modeli ya mali / Aina ya mali |
| Device | Perangkat | Kifaa |
| Working status / Functional / Not functional | Status fungsi | Hali ya utendaji / Inafanya kazi / Haifanyi kazi |
| Maintenance / Calibration | Pemeliharaan / Kalibrasi | Matengenezo / Ulinganifu wa vipimo (T) |
| Warranty | Garansi | Dhamana |
| Online / Offline | Online / Offline | Mtandaoni / Nje ya mtandao |
| Patient / Beneficiary | Pasien / Penerima manfaat | Mgonjwa / Mnufaika |
| Rabies / Dengue / Tuberculosis / HIV / Malaria | | Kichaa cha mbwa / Dengue / Kifua kikuu (TB) / VVU / Malaria |

## Limbah medis (WMS)

| Inggris | Indonesia | Swahili |
|---|---|---|
| Waste management | Pengelolaan limbah | Usimamizi wa taka |
| Medical waste | Limbah medis | Taka za matibabu |
| Hazardous and toxic waste (B3) | Limbah B3 | Taka hatarishi (B3) |
| Domestic waste | Limbah domestik | Taka za kawaida |
| Waste type / group / characteristic | Jenis / Kelompok / Karakteristik | Aina ya taka / Kundi la taka / Sifa ya taka |
| Waste classification / specification | Klasifikasi / Spesifikasi | Uainishaji wa taka / Vipimo mahususi vya taka |
| Waste source | Sumber limbah | Chanzo cha taka |
| Waste bag | Kantong limbah | Mfuko wa taka |
| Infectious / Non-infectious | Infeksius / Non infeksius | Ambukizi / Zisizo ambukizi |
| Sharps / Pathological | Tajam / Patologi | Zenye ncha kali / Za patholojia |
| Pharmaceutical / Chemical / Cytotoxic | Farmasi / Kimia / Sitotoksis | Za dawa / Za kemikali / Za sitotoksiki |
| Transporter / Transport | Pengangkut | Msafirishaji / Usafirishaji |
| Specialized transporter | Pengangkut khusus | Msafirishaji maalumu |
| Treatment (limbah) | Pengolahan / Pengolah | Uchakataji / Mchakataji |
| Landfill | Penimbusan / Penimbus | Ufukiaji (tempatnya: Dampo) / Mfukiaji |
| Recycler / Recycling | Pemanfaat | Mrejelezaji / Urejelezaji |
| Residue | Residu | Mabaki |
| Waste bank | Bank sampah | Benki ya taka |
| Incineration / Autoclave / Sterilization | Insinerasi / Autoklaf / Sterilisasi | Uchomaji / Autoklevu / Utakasaji |
| Temporary storage / Storage | TPS / Penyimpanan | Hifadhi ya muda / Hifadhi |
| Manifest | Manifes | Manifesti |
| Logbook | Logbook | Daftari la kumbukumbu |
| Partnership / Partner | Kerja sama / Mitra | Ushirikiano / Mshirika |
| Scale / Weighing / Manual weighing | Timbangan / Timbang / Timbang manual | Mizani / Upimaji uzito / Upimaji uzito wa mkono |
| Weight | Berat | Uzito |
| Waste generation (timbulan) | Timbulan | Uzalishaji wa taka |
| Handover | Serah terima | Makabidhiano |
| Driver / Vehicle / Vehicle number | Sopir / Kendaraan / Nomor kendaraan | Dereva / Gari / Namba ya gari |

## Umum

| Inggris | Swahili |
|---|---|
| Dashboard | Dashibodi |
| Settings / Global settings | Mipangilio / Mipangilio ya jumla |
| Save / Cancel / Back / Next / Submit / Close | Hifadhi / Ghairi / Rudi / Endelea / Wasilisha / Funga |
| Add / Create / Edit / Delete / Remove / Update | Ongeza / Unda / Hariri / Futa / Ondoa / Sasisha |
| Search / Filter / Reset / Apply | Tafuta / Chuja / Weka upya / Tumia |
| Export / Import / Download / Upload | Hamisha data / Ingiza data / Pakua / Pakia |
| List / Detail / View detail | Orodha / Maelezo / Angalia maelezo |
| Active / Inactive | Inatumika / Haitumiki |
| Activate / Deactivate | Washa / Zima |
| Created by / Created at / Updated by / Updated at | Imeundwa na / Imeundwa tarehe / Imesasishwa na / Imesasishwa tarehe |
| Yes / No | Ndiyo / Hapana |
| All | Zote (orang: Wote) |
| No data | Hakuna data |
| Log in / Log out / Password / Username | Ingia / Toka / Nenosiri / Jina la mtumiaji |
| Notification | Arifa |
| Quantity / Qty | Idadi |
| No. / SI No. (nomor urut) / Number | Na. / Namba |
| Reason / Comment / Note | Sababu / Maoni / Dokezo |
| Status / Type / Name / Description | Hali / Aina / Jina / Ufafanuzi |
| Code / Category / Data / File / Page | Msimbo / Kategoria / Data / Faili / Ukurasa |
| Address / Phone number / Email | Anwani / Namba ya simu / Barua pepe |
| Total / Average / Percentage | Jumla / Wastani / Asilimia |
| Region / Location | Eneo / Mahali |
| From / To (tanggal) | Kuanzia / Hadi |
| Period / Daily / Weekly / Monthly / Yearly | Kipindi / Kila siku / Kila wiki / Kila mwezi / Kila mwaka |
| Male / Female | Mwanaume / Mwanamke |

## Istilah tambahan

| Inggris | Swahili |
|---|---|
| Active substance / ingredient | Kiambato amilifu |
| Companion material / Substitute material | Bidhaa ambatani / Bidhaa mbadala |
| Gross capacity / Net capacity / Volume | Uwezo wa jumla / Uwezo halisi / Ujazo |
| Humidity / Threshold / Sensor | Unyevu / Kikomo / Kihisi |
| Serial number / Warehouse | Namba ya mfululizo / Ghala |
| Medical devices / Consumables / Reagent | Vifaa tiba / Vifaa tiba vya matumizi / Kitendanishi |
| Booster dose / Catch-up | Dozi ya nyongeza / Kufidia chanjo |
| Outreach service | Huduma ya mkoba (T; istilah Tanzania) |
| Disinfection / Pyrolysis / WWTP sludge | Uuaji wa vijidudu / Pirolisisi / Tope la mtambo wa majitaka |
| Follow-up (waste) / Acknowledge / Re-weigh | Ushughulikiaji / Tambua / Pima uzito upya |
| Scan / Sync / Refresh | Changanua / Usawazishaji / Onyesha upya |
| Workspace / Helpdesk / Audit trail | Eneo la kazi / Dawati la msaada / Kumbukumbu za ukaguzi |
| Recall / Referral back | Kuondolewa sokoni / Rufaa ya kurejeshwa (T) |

## Perlu ditinjau penutur asli lebih dulu

1. Bechi (batch): TMDA memakai «toleo», Kenya lebih sering «bechi».
2. Utupaji (discard) dan Uteketezaji (disposal): bedanya harus langsung terasa oleh petugas, terutama Uteketezaji wa ndani.
3. Akiba ya tahadhari (buffer) dan Usambazaji wa mwisho (last mile).
4. Mtoa huduma wa nje (third party) dan Msambazaji / Muuzaji (vendor order / pemasok aset).
5. Ukiukaji wa halijoto (temperature excursion), Kirekodi halijoto (logger), Ulinganifu wa vipimo (kalibrasi).
6. Kiyeyushi (diluent), Kidondoshi (dropper), Kichupa (vial; petugas sering mengatakan «vial»).
7. Mipango midogo (microplanning) dan Tarafa (sub-district; di Kenya padanannya bisa «kaunti ndogo»).
