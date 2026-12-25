# Glosarium Jepang SMILE Health

Acuan istilah untuk web, backend, dan mobile. Kode bahasa `ja` (browser `ja-JP`). Sumber istilah: publikasi berbahasa
Jepang dari MHLW (厚生労働省), WHO, UNICEF Jepang, dan JICA (予防接種, コールドチェーン, 感染性廃棄物, マニフェスト), serta
istilah gudang farmasi rumah sakit di Jepang (払出, 棚卸, 引当, ロット).

## Aturan gaya

- Label, judul, tombol, dan kolom: ringkas, kata benda atau サ変 tanpa する (保存, 追加, 注文一覧, 注文を追加). Tanpa titik.
- Kalimat, pesan, dan petunjuk: です・ます, diakhiri 。 Permintaan memakai 〜してください. Jangan memakai あなた; subjek dihilangkan.
- Placeholder isian: 〜を入力 / 〜を選択. Pesan validasi: 〜を入力してください / 〜を選択してください / {field}は必須です.
- Pesan sukses: 注文を作成しました. Pesan gagal: 注文を作成できませんでした. Konfirmasi: この注文を削除しますか？
- Tanda baca: 、。：；？！（）「」…. Kutipan memakai 「」. Rentang angka/tanggal memakai 〜.
- Tidak ada spasi antara huruf Jepang dan huruf Latin, angka, atau placeholder: 全{{total}}件, SMILEユーザーを追加.
  Spasi hanya di antara kata Latin (Global Fund) dan antara angka dan satuan Latin (0.5 ml).
- Angka memakai digit Latin (1,000), bukan 一二三, kecuali kata tetap. Tanggal: 2026年12月25日.
- Katakana memakai bunyi panjang di akhir (ユーザー, サーバー, マネージャー, メーカー, フォルダー).
  Tidak memakai katakana setengah lebar.
- Hindari kanji sederhana Cina (库, 单, 药); pakai bentuk Jepang (庫, 単, 薬).
- Placeholder (`{{name}}`, `{field}`), tag HTML, `\n`, dan struktur ICU (`{count, plural, one {…} other {…}}`) tidak boleh berubah.
  Bahasa Jepang tidak punya bentuk jamak, tetapi key `_one` dan `_other` tetap diisi, dan cabang ICU tetap lengkap.
- Kata bilangan: 件 (pesanan, catatan, data, batch), 品目 (material), か所 (entitas), 回分 (dosis), 本 (vial, alat suntik), 袋 (kantong
  limbah), 人 (orang), 台 (aset, kendaraan), 日 / か月 / 年 (durasi: 3日間, 2か月).
- Tidak diterjemahkan: SMILE, WMS, BPOM, PQS, KFA, ASIK, SatuSehat, GPS, ID, SKU, NIB, NIK, IoT, nama
  provinsi/fasilitas/merek. QR → QRコード.
- Akronim program nasional ditaruh dalam kurung setelah terjemahan: 学校予防接種月間（BIAS）.
- Teks Jepang mudah lebih panjang dari Inggris. Untuk tombol, tab, dan kolom tabel pilih kata paling pendek yang masih jelas
  (usahakan tombol sampai 8 huruf, kolom sampai 10 huruf).

## Organisasi dan wilayah

| Inggris | Indonesia | Jepang |
|---|---|---|
| Entity | Entitas | 機関 |
| Entity tag | Tag entitas | 機関タグ |
| Health facility / Healthcare facility | Faskes | 保健医療施設 |
| Community health center | Puskesmas | 保健センター（Puskesmas） |
| Sub-community health center | Pustu | 補助保健センター（Pustu） |
| Community health post | Posyandu | 地域保健ポスト（Posyandu） |
| Hospital / Clinic | RS / Klinik | 病院 / 診療所 |
| Ministry of Health | Kemenkes | 保健省 |
| Provincial Health Office | Dinkes Provinsi | 州保健局 |
| City/District Health Office | Dinkes Kab/Kota | 県・市保健局 |
| Port Health Office | KKP | 検疫所 |
| Province | Provinsi | 州 |
| Regency / City / District | Kabupaten / Kota | 県 / 市 (gabungan: 県・市) |
| Sub-district | Kecamatan | 郡 |
| Village | Desa/Kelurahan | 村 |
| Vendor / Sender (pengirim order) | Penyedia | 供給元 |
| Supplier (vendor aset, perusahaan) | Pemasok | サプライヤー |
| Customer / Receiver (penerima order) | Pelanggan | 納入先 |
| Third party | Pihak ketiga | 外部業者 |
| Manufacturer | Manufaktur | 製造業者 |
| User / Role | Pengguna / Peran | ユーザー / 役割 |
| Program | Program | プログラム |
| Activity | Kegiatan | 活動 |
| PIC / Person in charge | Penanggung jawab | 担当者 |

## Logistik dan stok

| Inggris | Indonesia | Jepang |
|---|---|---|
| Material | Material | 品目 |
| Trademark material | Material merek dagang | 銘柄品目 |
| Material hierarchy / Parent / Child | Hirarki material | 品目階層 / 親品目 / 子品目 |
| Batch / Batch number | Batch / Nomor batch | ロット / ロット番号 |
| Expiry date (juga label tanggal «Expired», «ED», «Exp.») | Tgl kedaluwarsa | 使用期限 |
| Expired (status) / Near expired | Kedaluwarsa / Hampir kedaluwarsa | 期限切れ / 期限間近 |
| Production date | Tanggal produksi | 製造日 |
| Stock | Stok | 在庫 |
| Stock on hand | Stok tersedia (total) | 現在庫 |
| Available stock | Stok tersedia | 利用可能在庫 |
| Allocated stock | Stok teralokasi | 引当済み在庫 |
| Opening / Closing / Remaining stock | Stok awal / akhir / sisa | 期首在庫 / 期末在庫 / 残在庫 |
| In transit | Dalam pengiriman | 輸送中 |
| Low stock / Overstock | Stok menipis / berlebih | 在庫不足 / 過剰在庫 |
| Stock out / Zero stock | Stok habis | 在庫切れ / 在庫ゼロ |
| Buffer stock / Buffer | Stok penyangga | バッファー在庫 / バッファー |
| Min / Max | Min / Maks | 最小 / 最大 (stok: 最小在庫 / 最大在庫) |
| Stock taking / Stock opname / Stock count | Stok opname | 棚卸 |
| Reconciliation | Rekonsiliasi | 照合 |
| Discrepancy / Difference | Selisih | 差異 |
| Order | Pesanan | 注文 |
| Request (tipe order) | Permintaan | 請求 |
| Distribution (tipe order) | Distribusi | 配布 |
| Return (tipe order) | Pengembalian | 返品 |
| Central distribution | Distribusi pusat | 中央配布 |
| Relocation | Relokasi | 移管 |
| Pending / Confirmed / Allocated | Tertunda / Dikonfirmasi / Dialokasikan | 処理待ち / 確認済み / 引当済み |
| Shipped / Fulfilled / Cancelled | Dikirim / Terpenuhi / Dibatalkan | 出荷済み / 完了 / キャンセル済み |
| Draft / Validated / Approved / Rejected | Draf / Tervalidasi / Disetujui / Ditolak | 下書き / 検証済み / 承認済み / 却下 |
| Transaction | Transaksi | 入出庫 (catatannya: 入出庫記録; jenisnya: 入出庫種別) |
| Issue | Pengeluaran | 払出 |
| Receive / Receipt | Penerimaan | 受領 |
| Ship / Shipment / Delivery | Pengiriman | 出荷 (perjalanannya: 輸送) |
| Allocate / Allocation | Alokasi | 引当 (rencana tahunan dan anggaran: 配分) |
| Add stock / Remove stock | Tambah stok / Kurangi stok | 在庫追加 / 在庫減少 |
| Transfer stock | Transfer stok | 在庫振替 |
| Consumption | Konsumsi | 消費 |
| Last mile (distribusi akhir) | Distribusi akhir | ラストマイル配布 |
| Discard (pembuangan) | Pembuangan | 廃棄 |
| Cancellation of discard | Pembatalan pembuangan | 廃棄取消 |
| Disposal / Extermination (pemusnahan) | Pemusnahan | 処分 |
| Self disposal | Pemusnahan mandiri | 自己処分 |
| Disposal instruction | Instruksi pemusnahan | 処分指示 |
| Disposal shipment | Pengiriman pemusnahan | 処分輸送 |
| Delivery order (DO) | Surat jalan | 納品書（DO） |
| Handover report (BAST) | Berita acara serah terima | 引渡書（BAST） |
| Minutes / Report document (berita acara) | Berita acara | 記録書 |
| Budget source / Budget year | Sumber anggaran / Tahun anggaran | 財源 / 予算年度 |
| Lead time | Waktu tunggu | リードタイム |
| Annual needs / commitment / realization | Kebutuhan / Komitmen / Realisasi tahunan | 年間必要量 / 年間コミットメント / 実績 |
| Annual planning / Microplanning | Perencanaan tahunan | 年間計画 / マイクロプランニング |
| Unit of distribution / consumption | Satuan distribusi / pemberian | 配布単位 / 使用単位 |
| Pieces per unit | Isi per kemasan | 入数 |
| Dose / Vial / Ampoule | Dosis / Vial / Ampul | 回分 (jadwal vaksin: 1回目) / バイアル / アンプル |
| Broken / Damaged / Frozen | Pecah / Rusak / Beku | 破損 / 損傷 / 凍結 |
| Recommendation | Rekomendasi | 推奨数量 |

## Imunisasi dan rantai dingin

| Inggris | Indonesia | Jepang |
|---|---|---|
| Immunization / Vaccination | Imunisasi / Vaksinasi | 予防接種 / ワクチン接種 |
| Routine immunization | Rutin | 定期接種 |
| Outbreak | Wabah | アウトブレイク |
| Outbreak response immunization | ORI | アウトブレイク対応接種（ORI） |
| Campaign | Kampanye | 接種キャンペーン |
| School immunization month | BIAS | 学校予防接種月間（BIAS） |
| Vaccine-preventable diseases | PD3I | ワクチン予防可能疾患（VPD） |
| Adverse event following immunization | KIPI | 予防接種後有害事象（KIPI） |
| Vaccine vial monitor (VVM) | VVM | ワクチンバイアルモニター（VVM） |
| Open vial / Closed vial | Vial terbuka / tertutup | 開封済みバイアル / 未開封バイアル |
| Diluent | Pelarut | 溶解液 |
| AD syringe (ADS) | ADS | ADシリンジ（ADS） |
| Syringe / Dropper | Alat suntik / Pipet tetes | 注射器 / スポイト |
| Safety box | Safety box | セーフティボックス |
| Coverage / Target | Cakupan / Sasaran | 接種率 (umum: カバー率) / 目標 (orang: 対象者) |
| Target group | Kelompok sasaran | 対象グループ |
| Index of use / Wastage | Indeks pemakaian / Wastage | 使用指数 / 損耗 |
| Surviving infant | Bayi bertahan hidup | 生存乳児 |
| Under two years | Baduta | 2歳未満児 |
| Women of reproductive age | WUS | 妊娠可能年齢の女性（WUS） |
| Vaccinator | Vaksinator | 接種担当者 |
| Cold chain / equipment (CCE) | Rantai dingin / CCE | コールドチェーン / コールドチェーン機器（CCE） |
| Cold storage | Cold storage | 保冷設備 (kapasitas: 保冷容量) |
| Refrigerator / Freezer | Kulkas / Freezer | 冷蔵庫 / 冷凍庫 |
| Cold room / Freezer room | Cold room / Freezer room | 冷蔵室 / 冷凍室 |
| Temperature monitoring / excursion | Pemantauan suhu / Ekskursi suhu | 温度監視 / 温度逸脱 |
| Temperature logger | Logger | 温度ロガー |
| RTMD | RTMD | 遠隔温度監視装置（RTMD） |
| Asset / Asset inventory | Aset / Inventaris aset | 資産 / 資産台帳 |
| Asset model / type | Model / Tipe aset | 資産モデル / 資産種別 |
| Working status / Functional / Not functional | Status fungsi | 稼働状況 / 正常 / 故障 |
| Maintenance / Calibration | Pemeliharaan / Kalibrasi | 保守 / 校正 |
| Warranty | Garansi | 保証 |
| Online / Offline | Online / Offline | オンライン / オフライン |
| Patient / Beneficiary | Pasien / Penerima manfaat | 患者 / 受益者 |
| Rabies / Dengue / Tuberculosis / HIV / Malaria | | 狂犬病 / デング熱 / 結核 / HIV / マラリア |

## Limbah medis (WMS)

| Inggris | Indonesia | Jepang |
|---|---|---|
| Waste management | Pengelolaan limbah | 廃棄物管理 |
| Medical waste | Limbah medis | 医療廃棄物 |
| Hazardous and toxic waste (B3) | Limbah B3 | 有害廃棄物（B3） |
| Domestic waste | Limbah domestik | 一般廃棄物 |
| Waste type / group / characteristic | Jenis / Kelompok / Karakteristik | 廃棄物種別 / 廃棄物区分 / 廃棄物特性 |
| Waste classification / specification | Klasifikasi / Spesifikasi | 廃棄物分類 / 廃棄物仕様 |
| Waste source | Sumber limbah | 発生源 |
| Waste bag | Kantong limbah | 廃棄物袋 |
| Infectious / Non-infectious | Infeksius / Non infeksius | 感染性 / 非感染性 |
| Sharps / Pathological | Tajam / Patologi | 鋭利物 / 病理 |
| Pharmaceutical / Chemical / Cytotoxic | Farmasi / Kimia / Sitotoksis | 医薬品 / 化学物質 / 細胞毒性 |
| Transporter / Transport | Pengangkut | 運搬業者 / 運搬 |
| Specialized transporter | Pengangkut khusus | 専門運搬業者 |
| Treatment (limbah) | Pengolahan / Pengolah | 処理 / 処理業者 |
| Landfill | Penimbusan / Penimbus | 埋立 / 埋立業者 |
| Recycler / Recycling | Pemanfaat | リサイクル業者 / リサイクル |
| Residue | Residu | 残渣 |
| Waste bank | Bank sampah | ごみ銀行 |
| Incineration / Autoclave / Sterilization | Insinerasi / Autoklaf / Sterilisasi | 焼却 / オートクレーブ / 滅菌 |
| Temporary storage / Storage | TPS / Penyimpanan | 一時保管 / 保管 |
| Manifest | Manifes | マニフェスト |
| Logbook | Logbook | 記録簿 |
| Partnership / Partner | Kerja sama / Mitra | 提携 / 提携先 |
| Scale / Weighing / Manual weighing | Timbangan / Timbang / Timbang manual | はかり / 計量 / 手動計量 |
| Waste generation (timbulan) | Timbulan | 廃棄物発生量 |
| Handover | Serah terima | 引き渡し |
| Driver / Vehicle / Vehicle number | Sopir / Kendaraan / Nomor kendaraan | 運転手 / 車両 / 車両番号 |

## Umum

| Inggris | Jepang |
|---|---|
| Dashboard | ダッシュボード |
| Settings / Global settings | 設定 / 全体設定 |
| Save / Cancel / Back / Next / Submit / Close | 保存 / キャンセル / 戻る / 次へ / 送信 / 閉じる |
| Add / Create / Edit / Delete / Remove | 追加 / 作成 / 編集 / 削除 / 削除 |
| Search / Filter / Reset / Apply | 検索 / 絞り込み / リセット / 適用 |
| Export / Import / Download / Upload | エクスポート / インポート / ダウンロード / アップロード |
| List / Detail / View detail | 一覧 / 詳細 / 詳細を見る |
| Active / Inactive | 有効 / 無効 |
| Activate / Deactivate | 有効化 / 無効化 |
| Created by / Created at / Updated by / Updated at | 作成者 / 作成日時 / 更新者 / 更新日時 |
| Yes / No | はい / いいえ |
| All | すべて |
| No data | データがありません |
| Log in / Log out / Password / Username | ログイン / ログアウト / パスワード / ユーザー名 |
| Notification | 通知 |
| Quantity / Qty | 数量 |
| Reason / Comment / Note | 理由 / コメント / 備考 |
| Status / Type / Name / Description | ステータス / 種別 / 名称 (orang: 氏名) / 説明 |
| Address / Phone number / Email | 住所 / 電話番号 / メールアドレス |
| Total / Average / Percentage | 合計 / 平均 / 割合 |
| Region / Location | 地域 / 場所 |
| From / To (tanggal) | 開始日 / 終了日 |
| Period / Daily / Weekly / Monthly / Yearly | 期間 / 日次 / 週次 / 月次 / 年次 |
| Male / Female | 男性 / 女性 |
