# Pembatalan Kantong Limbah

Fitur baru: operator dapat mengajukan pembatalan satu kantong limbah, dan Admin Healthcare Facility menyetujui atau menolaknya. Kantong yang pembatalannya disetujui akan dihapus (soft delete) sehingga hilang dari seluruh listing, laporan, dan logbook.

**Latar belakang.** Saat ini tidak ada mekanisme koreksi sama sekali di backend — tidak ada satu pun konsep cancel (`grep cancel|batal` di `src/` hanya menemukan panggilan ke API SPEED yang tidak berhubungan). Kesalahan input di lapangan (salah berat, salah karakteristik) hanya bisa diperbaiki lewat intervensi database manual.

---

## 1. Aturan bisnis

| Aturan | Ketentuan |
|---|---|
| Kantong yang boleh dibatalkan | Berstatus `IN_TEMPORARY_STORAGE` (label **"Tersimpan"**) **dan** belum masuk batch penyimpanan (`waste_treatment_group_id` masih `NULL`) |
| Cakupan pengajuan | 1 kantong per pengajuan |
| Pengaju | Operator Healthcare Facility |
| Yang mengonfirmasi | Admin Healthcare Facility, di entitas yang sama dengan kantong |
| Alasan pembatalan | `WRONG_WEIGHT` (Salah input berat), `WRONG_CHARACTERISTIC` (Kesalahan karakteristik), `OTHER` (Lainnya) |
| Catatan tambahan | Opsional, **kecuali** bila alasannya `OTHER` → wajib diisi |
| Alasan penolakan | Wajib diisi saat admin menolak |
| Masa berlaku pengajuan | 2×24 jam sejak diajukan; lewat itu otomatis kedaluwarsa |
| Selama menunggu persetujuan | Kantong **dikunci** — tidak bisa diproses aksi lain apa pun |
| Satu kantong | Hanya boleh punya satu pengajuan berstatus `PENDING` dalam satu waktu |

### Dua sub-status "Tersimpan" — hanya yang pertama yang bisa dibatalkan

Label "Tersimpan" menutupi dua kondisi yang berbeda, dan ini penting karena menentukan cakupan fitur:

| | `waste_status` | `waste_treatment_group_id` | Terjadi setelah | Bisa dibatalkan? |
|---|---|---|---|---|
| A | `IN_TEMPORARY_STORAGE` | **NULL** | `POST /api/v1/mobile/enter-weight` — kantong baru ditimbang dan dicatat | **Ya** |
| B | `IN_TEMPORARY_STORAGE` | terisi | `PATCH /api/v1/waste/temporary-store` — kantong masuk batch penyimpanan | Tidak |

`createWasteBag` tidak pernah mengisi `wasteTreatmentGroupId` — kolom itu tidak ada di payload `WasteBagModel.create` (`WasteBagRepositoryImpl.ts:839-870`), sementara statusnya langsung diisi `IN_TEMPORARY_STORAGE` sebagai nilai default. Grup baru terbentuk saat operator menjalankan aksi simpan sementara (`WasteBagRepositoryImpl.ts:928-949`).

Pembatalan hanya berlaku untuk kondisi A, yaitu jendela antara kantong dicatat dan kantong dimasukkan ke batch. Ini tepat mengenai kasus yang dituju — salah input berat atau salah karakteristik biasanya ketahuan segera setelah penimbangan. Konsekuensinya, begitu kantong masuk batch penyimpanan, koreksi harus lewat jalur lain.

Efek sampingnya menyederhanakan implementasi: kantong yang dibatalkan tidak pernah menjadi anggota grup mana pun, sehingga tidak ada counter grup yang perlu dihitung ulang dan tidak ada grup yang bisa menjadi kosong.

---

## 2. Alur dan status pengajuan

```
                    Operator ajukan
                          │
                          ▼
                     ┌─────────┐
                     │ PENDING │  ← kantong terkunci dari semua aksi
                     └────┬────┘
            ┌─────────────┼─────────────┐
            ▼             ▼             ▼
      ┌──────────┐  ┌──────────┐  ┌─────────┐
      │ APPROVED │  │ REJECTED │  │ EXPIRED │
      └──────────┘  └──────────┘  └─────────┘
       Admin setuju   Admin tolak   Lewat 2×24 jam
       → kantong      → kantong     → kantong
         di-soft        kembali       kembali
         delete         normal        normal
```

Status kantong (`waste_bag.waste_status`) **tidak berubah** sama sekali di alur ini. Tidak ada nilai `CANCELLED` baru — "dibatalkan" dinyatakan oleh kombinasi `waste_bag_cancellation_request.status = 'APPROVED'` dan `waste_bag.deleted_at IS NOT NULL`. Alasannya: enum `waste_status` terduplikasi di 6 file TypeScript plus DDL, sehingga menambah nilai baru jauh lebih mahal dan berisiko daripada memakai tabel pengajuan terpisah.

---

## 3. Endpoint baru

Semua di bawah `/api/v1/waste-bag-cancellation`. **Tidak ada versi mobile** — aplikasi mobile memanggil path yang sama.

| Verb | Endpoint | Akses |
|---|---|---|
| POST | `/api/v1/waste-bag-cancellation` | Operator HF (dan Admin HF) |
| GET | `/api/v1/waste-bag-cancellation` | Semua role, ter-scope entitas |
| GET | `/api/v1/waste-bag-cancellation/:id` | Semua role, ter-scope entitas |
| PATCH | `/api/v1/waste-bag-cancellation/:id/confirm` | Admin HF |

### 3.1 Ajukan pembatalan

```
POST /api/v1/waste-bag-cancellation
Authorization: Bearer <token operator>
```
```json
{
  "wasteBagQrCodeId": "000118092026",
  "cancellationReason": "WRONG_WEIGHT",
  "additionalNote": "Timbangan belum dinolkan saat penimbangan"
}
```

`additionalNote` wajib diisi bila `cancellationReason` bernilai `OTHER`, opsional untuk dua alasan lainnya.

**Response 201**
```json
{
  "status": "success",
  "data": {
    "id": 42,
    "wasteBagId": 489201,
    "wasteBagQrCodeId": "000118092026",
    "healthcareFacilityId": 17,
    "status": "PENDING",
    "cancellationReason": "WRONG_WEIGHT",
    "additionalNote": "Timbangan belum dinolkan saat penimbangan",
    "requestedBy": "9f2c...",
    "requestedAt": "2026-09-18T08:12:44.120Z",
    "expiresAt": "2026-09-20T08:12:44.120Z"
  }
}
```

### 3.2 Daftar pengajuan

```
GET /api/v1/waste-bag-cancellation?page=1&limit=10&status=PENDING
```

Filter yang didukung: `status`, `cancellationReason`, `search`, `startDate`, `endDate`, `healthcareFacilityId` (hanya Super Admin yang boleh mengisi; role lain otomatis dikunci ke entitasnya sendiri). Response memakai format pagination standar `{ data, pagination: { total, pages, currentPage, perPage } }`.

### 3.3 Detail pengajuan

```
GET /api/v1/waste-bag-cancellation/:id
```

### 3.4 Konfirmasi admin

```
PATCH /api/v1/waste-bag-cancellation/42/confirm
Authorization: Bearer <token admin HF>
```
```json
{ "status": "APPROVED" }
```
atau
```json
{ "status": "REJECTED", "rejectedReason": "Berat sudah sesuai hasil verifikasi ulang" }
```

`rejectedReason` wajib diisi saat `status` bernilai `REJECTED`.

### 3.5 Kode error

| Kode | HTTP | Arti |
|---|---|---|
| `WASTE_BAG_NOT_FOUND` | 422 | Kantong tidak ditemukan atau sudah dibatalkan sebelumnya |
| `INVALID_WASTE_BAG_STATUS` | 422 | Kantong bukan berstatus Tersimpan |
| `WASTE_BAG_ALREADY_GROUPED` | 422 | Kantong sudah masuk batch penyimpanan |
| `CANCELLATION_ALREADY_PENDING` | 422 | Sudah ada pengajuan menunggu persetujuan untuk kantong ini |
| `NOTE_REQUIRED_FOR_OTHER_REASON` | 422 | Alasan `OTHER` tanpa catatan tambahan |
| `REJECTION_REASON_REQUIRED` | 422 | Menolak tanpa alasan |
| `FORBIDDEN_ENTITY_MISMATCH` | 403 | Kantong bukan milik faskes pemanggil |
| `REQUEST_NOT_FOUND` | 404 | Pengajuan tidak ada |
| `REQUEST_ALREADY_PROCESSED` | 422 | Pengajuan sudah disetujui/ditolak |
| `REQUEST_EXPIRED` | 422 | Pengajuan sudah kedaluwarsa |
| `CANCELLATION_IN_PROGRESS` | 422 | Dikembalikan endpoint **lain** saat kantong sedang terkunci |

Seluruh pesan tersedia dalam ID dan EN di `src/translations/{id,en}/translation.json` pada blok `waste-bag-cancellation.error`, kecuali `CANCELLATION_IN_PROGRESS` yang masuk ke blok `waste.error` yang sudah ada.

---

## 4. Endpoint terdampak

### 4.1 Diblokir selama pengajuan `PENDING`

**Lama:** kantong berstatus Tersimpan bisa langsung diproses ke tahap mana pun.
**Baru:** selama ada pengajuan pembatalan yang menunggu persetujuan, seluruh aksi berikut ditolak dengan `CANCELLATION_IN_PROGRESS`.
**Dampak:** mencegah kantong terlanjur pindah status atau masuk grup lain, lalu pembatalannya disetujui dan menghapus data yang sudah dipakai di tempat lain.

| Verb | Endpoint |
|---|---|
| PATCH | `/api/v1/waste/temporary-store` |
| PATCH | `/api/v1/waste/cold-store` |
| PATCH | `/api/v1/waste/internal_landfill` |
| PATCH | `/api/v1/waste/sterilise` |
| PATCH | `/api/v1/waste/incinerate` |
| PATCH | `/api/v1/waste/follow-up/transport-request` |
| PATCH | `/api/v1/waste/follow-up/transport-external-request` |
| POST | `/api/v1/waste/follow-up-treatment` |
| POST | `/api/v1/mobile/waste/follow-up-action` |
| POST | `/api/v1/mobile/waste/follow-up-treatment` |
| POST | `/api/v1/mobile/waste/post-treatment` |

Dua endpoint follow-up-treatment **menyaring** kantong terkunci dari daftar pilihan, bukan mengembalikan error — supaya operator tidak pernah ditawari kantong yang tidak bisa diproses.

> **Perbaikan yang menyertai.** Controller `temporary-store`, `cold-store`, `sterilise`, dan `incinerate` saat ini salah memetakan kode error: `if (!result) res.fail(...)` lalu `res.success(result)`. Karena string non-kosong bernilai truthy, endpoint-endpoint itu membalas **HTTP 200 dengan body berisi kode error**. Tanpa diperbaiki, penguncian tidak akan terlihat di jalur web. Jalur mobile sudah benar.
>
> Sekalian diperbaiki: `mobileWastePostTreatmentController` memanggil `res.fail(...)` tanpa `return` lalu jatuh ke `res.success` — double-send.

### 4.2 Hasil berubah — kantong yang dibatalkan hilang sendirinya

**Lama:** kantong yang salah input tetap muncul di semua laporan.
**Baru:** kantong yang pembatalannya disetujui hilang dari listing, dashboard, ekspor, dan logbook.
**Dampak:** tidak ada perubahan kode yang diperlukan — `paranoid: true` pada model dan ~68 raw query yang sudah memfilter `deleted_at IS NULL` menanganinya otomatis. Tapi **QA akan melihat angka bergerak**, jadi ini perlu dikomunikasikan.

Terdampak: `GET /api/v1/waste/` dan seluruh turunannya (`/transactions`, `/tracking-by-characteristics`, `/tracking-by-waste-source`, `/logbook`, `/waste-tracking-all/export`, `/waste-group/export`, `/waste-external/export`, `/waste-group-details/:id`, `/waste-bag-internal-treatment-details/:qr`), seluruh `GET /api/v1/dashboard/*` (12 route), seluruh `GET /api/v1/dashboard-monitoring/*` (9 route), `GET /api/v1/speed/*`, `GET /api/v1/mobile/waste/*`, `GET /api/v1/mobile/homepage/*`.

Endpoint grup (`/waste-bag-treatment-group/*`, `/waste-transport-external-group/*`, `/waste-treatment-external-group/*`) **tidak terdampak**, karena kantong yang bisa dibatalkan menurut definisi belum pernah menjadi anggota grup mana pun.

### 4.3 Hasil salah kalau tidak diperbaiki

| Endpoint | Masalah | Perbaikan |
|---|---|---|
| `GET /api/v1/waste/transaction-history` | Raw SQL di `src/shared/utils/logHistories.ts` (baris 25, 70, 82, 97, 110) tidak memfilter `deleted_at` → kantong yang dibatalkan tetap muncul | Tambah `AND wb.deleted_at IS NULL` |
| — | `src/shared/utils/wasteBagLogHistory.ts:28`, masalah sama | Idem (prioritas rendah, id-nya datang dari include yang sudah terfilter) |

---

## 5. Perubahan database

Repo ini tidak punya migration tool. Perubahan skema ditulis sebagai file SQL bertanggal di `docs/db/` yang dijalankan manual, lalu dicerminkan ke `docs/db/wms.sql`.

**File baru:** `docs/db/2026-09-18_<TICKET>_waste_bag_cancellation_request.sql`

### 5.1 Tabel baru

```sql
CREATE TABLE `waste_bag_cancellation_request` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) DEFAULT NULL,

  `waste_bag_id` bigint(20) unsigned NOT NULL,
  `waste_bag_qr_code_id` varchar(255) NOT NULL COMMENT 'QR asli, tanpa suffix',
  `healthcare_facility_id` bigint(20) unsigned NOT NULL,

  `status` enum('PENDING','APPROVED','REJECTED','EXPIRED') NOT NULL DEFAULT 'PENDING',
  `cancellation_reason` enum('WRONG_WEIGHT','WRONG_CHARACTERISTIC','OTHER') NOT NULL,
  `additional_note` varchar(500) DEFAULT NULL COMMENT 'Wajib bila cancellation_reason = OTHER',

  `waste_status_snapshot` varchar(50) NOT NULL DEFAULT 'IN_TEMPORARY_STORAGE',
  `weight_in_kgs_snapshot` decimal(10,3) DEFAULT NULL,

  `requested_by` varchar(36) NOT NULL COMMENT 'users.user_uuid',
  `requested_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `expires_at` datetime(3) NOT NULL COMMENT 'requested_at + 48 jam',

  `approved_by` varchar(36) DEFAULT NULL,
  `approved_at` datetime(3) DEFAULT NULL,
  `rejected_by` varchar(36) DEFAULT NULL,
  `rejected_at` datetime(3) DEFAULT NULL,
  `rejected_reason` varchar(255) DEFAULT NULL,
  `expired_at` datetime(3) DEFAULT NULL,

  `deleted_at` datetime DEFAULT NULL,
  `deleted_by` bigint(20) DEFAULT NULL,

  -- Opsional: menjamin satu PENDING per kantong di level DB
  `pending_waste_bag_id` bigint(20) unsigned
    AS (IF(`status` = 'PENDING', `waste_bag_id`, NULL)) PERSISTENT,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wbcr_one_pending_per_bag` (`pending_waste_bag_id`),
  KEY `idx_wbcr_waste_bag_id` (`waste_bag_id`),
  KEY `idx_wbcr_qr_status` (`waste_bag_qr_code_id`,`status`),
  KEY `idx_wbcr_status_expires_at` (`status`,`expires_at`),
  KEY `idx_wbcr_hf_status_created` (`healthcare_facility_id`,`status`,`created_at`),
  KEY `idx_wbcr_requested_by` (`requested_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

Kolom snapshot (`waste_status_snapshot`, `weight_in_kgs_snapshot`) diperlukan karena setelah kantong di-soft delete, relasi ke `waste_bag` akan mengembalikan `null` (tersaring `paranoid`). Listing pengajuan harus membaca snapshot, bukan relasi. Tidak ada snapshot id grup karena kantong yang bisa dibatalkan selalu belum bergrup.

Relasi ke kantong memakai `waste_bag_id` numerik, bukan QR — karena QR bisa dipakai ulang (lihat 5.3), satu nilai QR bisa dimiliki beberapa baris `waste_bag` sepanjang waktu.

`uq_wbcr_one_pending_per_bag` sifatnya **opsional**. Gunanya menutup celah race antara dua submit bersamaan, karena repo ini tidak memakai transaksi di jalur tulis waste bag sama sekali. Kalau ops menolak generated column, buang saja — dampaknya kecil dan sembuh sendiri: pengajuan PENDING kedua akan gagal saat validasi ulang di dalam transaksi persetujuan, lalu di-EXPIRED oleh cron.

### 5.2 Kolom soft delete pada `waste_bag`

`docs/db/wms.sql` tidak memuat `deleted_at`/`deleted_by` pada `waste_bag`, padahal modelnya mendeklarasikan `paranoid: true` dan ada cron berjalan yang memakai `wb.deleted_at IS NULL`. Artinya dump-nya basi dan kolomnya hampir pasti sudah ada di produksi. **Verifikasi dulu ke database live**, jangan berpatokan pada file:

```sql
SHOW COLUMNS FROM waste_bag LIKE 'deleted%';
SHOW COLUMNS FROM scheduled_events LIKE 'deleted%';
SHOW COLUMNS FROM waste_bag_audit_trail LIKE 'waste_bag_qr_code';
```

Jalankan blok berikut **hanya bila** hasilnya kosong:

```sql
ALTER TABLE `waste_bag`
  ADD COLUMN `deleted_at` datetime DEFAULT NULL AFTER `material_ids`,
  ADD COLUMN `deleted_by` bigint(20) DEFAULT NULL AFTER `deleted_at`,
  ADD INDEX `idx_waste_bag_deleted_at` (`deleted_at`);
```

### 5.3 QR code bisa dipakai ulang — tanpa mengubah index

`UNIQUE KEY waste_bag_qr_code_id` **tidak diubah**: tidak ada `DROP INDEX`, tidak ada generated column pada `waste_bag`, tidak ada rebuild tabel ~490 ribu baris.

Sebagai gantinya, saat pembatalan disetujui nilai QR pada baris yang dibatalkan ditulis ulang:

```
000118092026   →   000118092026__CANCELLED__42
                                             └── id pengajuan
```

Nilai QR asli langsung bebas dan bisa didaftarkan ulang lewat alur scan + enter-weight seperti biasa. Karena id pengajuan unik, satu QR boleh dibatalkan berkali-kali tanpa bentrok. Kolomnya `varchar(255)` sementara QR aslinya 12 karakter, jadi ruangnya lebih dari cukup.

Format dan parser-nya ditaruh di satu tempat, `src/shared/utils/cancelledWasteBagQrCode.ts`:

```ts
export const CANCELLED_QR_SUFFIX = '__CANCELLED__';
export const toCancelledQrCode = (qr: string, requestId: number) => `${qr}${CANCELLED_QR_SUFFIX}${requestId}`;
export const toOriginalQrCode = (qr: string) => qr.split(CANCELLED_QR_SUFFIX)[0];
```

Constraint UNIQUE yang tetap ada justru menjadi jaring pengaman: bila suffix sampai bentrok, transaksi gagal dan rollback, bukan menghasilkan dua kantong hidup dengan QR yang sama.

Selain `waste_bag`, satu-satunya tabel lain yang menyimpan QR sebagai string adalah `waste_bag_record` — mirror ingestion pihak ketiga yang hanya diisi lewat `POST /api/v1/waste-record` dan tidak tersentuh alur ini.

---

## 6. Penguncian kantong

Pengecekan ditaruh di `WasteBagRepositoryImpl`, bukan di controller atau use case. Alasannya: controller web dan mobile membangun use case yang sama di atas repository yang sama, sehingga guard di lapisan repository otomatis mencakup kedua jalur sekaligus jalur baru di masa depan, dengan satu kali edit per metode.

Helper baru `src/infrastructure/database/repositories/wasteBagCancellationLock.ts`:

```ts
/** QR di antara `ids` yang sedang punya pengajuan pembatalan PENDING. */
export async function findLockedWasteBagQrCodeIds(ids: string[]): Promise<string[]>
```

Satu query terindeks per mutasi, tanpa menambah join ke jalur baca yang sering dipanggil.

Titik penyisipan di `WasteBagRepositoryImpl.ts` — sebagai statement pertama di dalam `try`, mengembalikan `'CANCELLATION_IN_PROGRESS'`:

| Baris | Metode |
|---|---|
| 508 | `getListTreatment` (menyaring, bukan error) |
| 894 | `temporaryStoreWasteBag` |
| 965 | `coldStoreWasteBag` |
| 1083 | `internalLandfillTreatment` |
| 1147 | `autoclaveWasteBag` |
| 1211 | `incinerateWasteBag` |
| 1273 | `createTransportRequestedWasteBag` |
| 1537 | `createTransportExternalRequestedWasteBag` |
| 2180 | `postTreatment` |

Yang paling menentukan dari daftar di atas adalah `temporaryStoreWasteBag`: aksi itulah yang memindahkan kantong keluar dari himpunan yang boleh dibatalkan. Sisanya guard satu baris yang sama, dipasang agar tidak ada jalur yang terlewat sekarang maupun nanti.

**Harus early return, bukan WHERE clause.** Kalau guard dipasang sebagai kondisi tambahan di `WasteBagModel.update(...)`, update akan mengenai 0 baris tetapi metodenya tetap mengembalikan group id — padahal `waste_treatment_group` sudah terlanjur dibuat beberapa baris sebelumnya. Hasilnya transaksi setengah jadi dengan grup basi.

**Tidak dikunci** (sudah diverifikasi): `createHandoverTransport*`, `createPickUpTransportExternal*`, `createHandoverTreatmentExternal*`, `createReceivingTreatmentExternal*`, `inTransitWasteBag`, `thirdPartyHandedOverWasteBag`, `landfillWasteBag`, `recycleWasteBag`, SPEED, dan `WasteTreatmentExternalGroupImpl` — semuanya bekerja pada kantong yang sudah melewati Tersimpan (dikunci lewat id grup), yang menurut aturan bisnis tidak mungkin punya pengajuan PENDING.

**Scheduler.** `maximumTemporaryStorageDurationScheduler` menegur operator soal kantong yang terlalu lama tersimpan. Tambahkan satu klausa agar tidak menegur kantong yang sedang diajukan pembatalan — menagih operator untuk memproses kantong yang justru sedang dilarang disentuh adalah pengalaman terburuk yang mungkin:

```sql
AND NOT EXISTS (SELECT 1 FROM waste_bag_cancellation_request r
                WHERE r.waste_bag_id = wb.id AND r.status = 'PENDING')
```

---

## 7. Yang terjadi saat pembatalan disetujui

Seluruh langkah berjalan dalam satu `sequelize.transaction`. Ini transaksi pertama di jalur tulis waste bag — tidak ada satu pun metode status yang sudah ada memakainya — jadi ini peningkatan yang disengaja, bukan pola yang disalin.

1. **Klaim pengajuan** dengan `WHERE id = ? AND status = 'PENDING'`. Bila 0 baris terpengaruh → rollback, kembalikan `REQUEST_ALREADY_PROCESSED`. Ini yang mencegah dua admin menyetujui bersamaan.
2. **Kunci dan validasi ulang kantong** (`lock: t.LOCK.UPDATE`). Status harus masih `IN_TEMPORARY_STORAGE` **dan** `waste_treatment_group_id` masih `NULL` — kantong bisa saja masuk batch di sela waktu antara pengajuan dan persetujuan.
3. **Simpan nilai sebelum dihapus**: status, faskes, QR, berat — semuanya dibutuhkan audit trail setelah baris menjadi tak terlihat.
4. **Bebaskan QR dan soft delete.** QR ditulis ulang dengan suffix, lalu `destroy()`. Perhatikan: `deleted_by` bertipe `BIGINT` sehingga diisi `req.user.id` (numerik), sedangkan `updated_by` bertipe `varchar(36)` dan diisi `req.user.user_uuid`. **Kedua identitas ini tidak bisa saling menggantikan.**
5. **Tulis ulang riwayat audit ke QR bersuffix.** `waste_bag_audit_trail` mengunci kantong lewat string QR, jadi tanpa langkah ini riwayat kantong lama dan kantong baru (QR sama, didaftarkan ulang) akan tercampur dalam satu daftar. Tabel itu punya `KEY idx_waste_bag_id` sehingga UPDATE-nya terindeks dan murah:
   ```sql
   UPDATE waste_bag_audit_trail
   SET waste_bag_id = :cancelledQr, waste_bag_qr_code = :cancelledQr
   WHERE waste_bag_id = :originalQr
   ```
6. **Bersihkan scheduled event** milik kantong tersebut (di luar transaksi). Normalnya nol baris, tapi bila sampai ada, `ProcessScheduledEventUseCase` akan melempar error untuk kantong yang sudah terhapus, dan karena `failEvent` berada di cabang penanganan yang berbeda, barisnya akan dipilih ulang setiap 5 menit — **loop retry tanpa akhir**.
7. **Publikasi notifikasi dan audit trail setelah commit**, supaya rollback tidak meninggalkan baris audit hantu.

**Tidak ada counter grup yang perlu disentuh.** Karena kantong yang bisa dibatalkan belum pernah masuk grup mana pun, `waste_treatment_group.total_bags_count` dan `total_weight_in_kgs` tidak terpengaruh sama sekali, dan tidak ada grup yang bisa menjadi kosong akibat pembatalan. Ini menghilangkan satu langkah transaksi sekaligus satu risiko: laporan historis per grup tetap immutable.

---

## 8. Notifikasi dan audit trail

### Audit trail

Empat event baru pada `waste_bag_audit_trail`. Kolom `event` bertipe `varchar(255)` bebas, jadi tidak ada perubahan skema:

`WASTE_BAG_CANCELLATION_REQUESTED` · `_APPROVED` · `_REJECTED` · `_EXPIRED`

**Jangan menambahkan keempatnya ke `SCHEDULABLE_EVENTS`.** Listener yang sama menjalankan dua handler sekaligus, sehingga entri di sana akan membuat baris `scheduled_events` yang menunjuk kantong yang sudah terhapus.

**Metadata wajib inline.** `WasteBagAuditTrailRepositoryImpl` akan melakukan lookup ulang ke `waste_bag` bila `healthcareFacilityId` atau `wasteStatus` tidak disertakan di metadata — dan lookup itu bersifat `paranoid`, sehingga setelah soft delete pasti meleset, handler melempar error, pesan di-`nack` tanpa requeue, dan **baris audit hilang diam-diam**. Jadi setiap `logInfo` pembatalan wajib menyertakan keduanya secara inline.

Khusus event `_APPROVED`, `wasteBagId` memakai QR **bersuffix** agar barisnya ikut ke riwayat kantong lama alih-alih menempel ke QR yang sudah dibebaskan. Tiga event lainnya memakai QR asli karena kantongnya masih hidup.

### Notifikasi

Empat template baru di `src/shared/types/notificationHelper.ts`:

| Event | Judul | Penerima |
|---|---|---|
| `WASTE_BAG_CANCELLATION_REQUESTED` | Pengajuan Pembatalan Kantong Limbah | Admin di entitas pemohon |
| `WASTE_BAG_CANCELLATION_APPROVED` | Pembatalan Kantong Limbah Disetujui | Pemohon asli |
| `WASTE_BAG_CANCELLATION_REJECTED` | Pembatalan Kantong Limbah Ditolak | Pemohon asli |
| `WASTE_BAG_CANCELLATION_EXPIRED` | Pengajuan Pembatalan Kedaluwarsa | Pemohon asli |

`sendMultiNotification` membangun payload dari **user yang sedang beraksi**, sehingga tidak bisa menyasar pemohon. Untuk tiga notifikasi terakhir, payload dirakit manual dan dikirim lewat `processNotification`, dengan token FCM diambil dari `UserFcmTokenRepositoryImpl.getTokenByUserId(uuid, entityId)` yang sudah ada.

> Baris `notifications` dan push FCM ditulis oleh **worker eksternal** yang mengonsumsi antrean `firebase_notifications`. Repo ini hanya melakukan enqueue, jadi pengiriman notifikasi tidak bisa diverifikasi dari codebase ini saja — cek log worker saat pengujian.

Catatan: template notifikasi di sekitarnya berbahasa Inggris sementara kebutuhan fitur ini berbahasa Indonesia. Perlu diselaraskan dengan tim, bukan diterjemahkan diam-diam.

---

## 9. Cron kedaluwarsa

File baru `src/interfaces/schedulers/jobs/expireWasteBagCancellationRequestScheduler.ts`, didaftarkan di `src/cli.ts` dan `package.json`:

```
npm run cron:expire-waste-bag-cancellation-request
```

Menandai pengajuan `PENDING` yang `expires_at`-nya sudah lewat menjadi `EXPIRED`, mengirim notifikasi ke pemohon, dan menulis audit trail. Kantong **tidak disentuh** — otomatis terbuka kembali karena helper penguncian hanya memfilter status `PENDING`. Jadwal yang disarankan: setiap jam. Crontab-nya sendiri berada di luar repo ini.

Dua penyimpangan disengaja dari scheduler yang dicontek (`updateStatusManualWeighingApprovalScheduler`):

- **Offset tidak dinaikkan.** Template melakukan `offset += limit` padahal UPDATE-nya sendiri mengeluarkan baris dari himpunan WHERE, sehingga setiap putaran berikutnya melewatkan sejumlah baris yang sudah bergeser. Karena himpunan kandidat menyusut tiap iterasi, query selalu dari offset 0 sampai SELECT mengembalikan kosong.
- **Notifikasi tertarget.** Template menyiarkan ke semua user di entitas; di sini hanya pemohon.

---

## 10. Catatan operasional dan risiko

| # | Hal | Keterangan |
|---|---|---|
| 1 | Riwayat audit pindah alamat | Setelah disetujui, riwayat kantong lama hanya bisa dicari dengan QR bersuffix (`?wasteBagId=<qr>__CANCELLED__<id>`), bukan QR asli. Perlu dikonfirmasi ke frontend/QA agar tidak dikira hilang. Akar masalahnya `waste_bag_audit_trail` mengunci pada string QR, bukan `waste_bag.id` — perbaikan struktural adalah tiket terpisah. |
| 2 | SPEED | Kantong yang dibatalkan akan hilang dari laporan SPEED. Bila kantong itu **sudah** dikirim ke endpoint pemerintah, terjadi selisih rekonsiliasi dan tidak ada mekanisme retraksi di codebase ini. Perlu keputusan produk: apakah pembatalan dilarang setelah kantong dilaporkan ke atas. |
| 3 | Logbook regulasi | `GET /api/v1/waste/logbook` dan ekspornya tidak akan lagi menampilkan kantong yang dibatalkan. Konfirmasi bahwa ini memang yang diinginkan, bukan "tampilkan sebagai dibatalkan". |
| 4 | `ALTER TABLE waste_bag` | Hanya diperlukan bila kolom soft delete memang belum ada. Tabelnya ~490 ribu baris, jadi gabungkan penambahan kolom dan index dalam satu statement dan jadwalkan di maintenance window. Index UNIQUE QR tidak disentuh sama sekali. |
| 5 | `waste_bag_record` | Mirror ingestion pihak ketiga, tidak ikut dibatalkan. Sudah diverifikasi tidak berada di jalur enter-weight. |
| 6 | `waste_group_ids` | `createWasteBag` memasang `is_read_only = true` pada setiap treatment group yang disebut di `wasteGroupIds`. Pembatalan tidak melepasnya, sehingga grup tersebut tetap beku dan hilang dari `/waste-bag-treatment-group/pending`. Relevan hanya bila kantong yang dibatalkan memakai `wasteGroupIds` — perlu konfirmasi apakah ditangani di tiket ini. |
| 7 | Gating role | `authorizeRoles` saat ini **tidak berfungsi** — middleware-nya membangun daftar role dari array hardcoded berisi ke-20 role, bukan dari role pemanggil. Memperbaikinya di luar cakupan (akan mem-403 seluruh sistem). Fitur ini memakai tiga lapis: `authorizeRoles` tetap dipasang sebagai dokumentasi niat, middleware baru `requireExternalRoles` yang membaca `req.user.external_roles`, dan pengecekan entitas di use case yang bekerja apa pun nilai string role-nya. |

---

## 11. Estimasi pengerjaan

Asumsi: **1 backend developer** yang sudah familiar dengan repo ini. Satuan = hari kerja. Belum termasuk frontend, mobile, QA formal, dan worker notifikasi eksternal.

| Bagian | Pekerjaan | Estimasi |
|---|---|---|
| 0 | Verifikasi skema live (koordinasi DBA/ops) | 0,5 |
| 1 | DDL tabel baru + kolom soft delete bila perlu | 0,5 |
| 2 | Model, entity, repository interface, repository impl, registrasi InfraRegistry | 2 |
| 3 | DTO + 4 use case | 1 |
| 4 | Zod schema, controller, routes, `requireExternalRoles`, registrasi router | 1 |
| 5 | Helper penguncian + 9 titik guard + perbaikan pemetaan error 4 controller + scheduler | 2 |
| 6 | Transaksi persetujuan: rename QR, rewrite audit trail, bersihkan scheduled event | 2 |
| 7 | Template notifikasi + emisi + `processNotification` ke pemohon | 1 |
| 8 | Cron kedaluwarsa + `cli.ts` + `package.json` | 1 |
| 9 | i18n (2 file) | 0,25 |
| 10 | Perbaikan raw SQL `logHistories.ts` + `wasteBagLogHistory.ts` | 0,5 |
| 11 | Dokumentasi (`wms.sql`, ERD, flow, endpoint map, role-flows, Postman) | 0,75 |
| 12 | Verifikasi manual 13 skenario + perbaikan temuan | 2 |
| | **Total** | **≈ 14,5 hari kerja (≈ 3 minggu)** |

**Dengan buffer 20% → ≈ 17,5 hari kerja.** Repo ini tidak punya test otomatis sama sekali (`npm test` masih stub, tidak ada jest/vitest), sehingga porsi verifikasi manual tidak bisa dipangkas.

**Bila dikerjakan 2 developer** — dev A mengambil bagian 2–4 dan 7, dev B mengambil bagian 5–6 setelah bagian 2 selesai, bagian 9–11 paralel oleh siapa pun — kalender turun ke **≈ 9–10 hari kerja**. Bagian 0 memblokir bagian 1 dan 6, jadi jalankan paling awal.

### Yang bisa menambah estimasi

| Kondisi | Tambahan |
|---|---|
| `waste_bag.deleted_at` ternyata belum ada di produksi | + maintenance window untuk `ALTER TABLE` ~490 ribu baris |
| String role di `external_roles` tidak konsisten dan `authorizeRoles` perlu diperbaiki betulan | + 1 hari, dengan risiko regresi ke seluruh sistem |
| Ditemukan raw SQL tak terfilter di luar `logHistories.ts` | + 0,5–1 hari |
| Produk memutuskan pembatalan diblokir untuk kantong yang sudah dilaporkan ke SPEED | + 1 hari |

### Urutan pengerjaan

Bagian 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12.

Bagian 5 dan 6 dapat dirilis terpisah setelah bagian 2 selesai. Bagian 9 dapat dikerjakan paralel kapan saja.

---

## 12. Skenario verifikasi

Tidak ada test framework di repo ini, jadi seluruh verifikasi lewat HTTP dan SQL. Siapkan: `npm run dev`, RabbitMQ hidup (kalau tidak, `logInfo` akan melempar), consumer berjalan, serta token Operator HF dan Admin HF di entitas yang sama plus satu Admin HF di entitas berbeda.

1. **Ajukan.** Buat dan simpan sementara satu kantong, ajukan pembatalan → 201. Cek `status='PENDING'`, `expires_at ≈ requested_at + 48 jam`, kolom snapshot terisi, audit trail `..._REQUESTED` muncul, dan tidak ada baris `scheduled_events` baru.
2. **Validasi alasan `OTHER`.** Tanpa catatan → 400. Dengan spasi saja → tetap 400. Dengan teks nyata → 201.
3. **Duplikat.** Ajukan lagi untuk kantong yang sama → `CANCELLATION_ALREADY_PENDING`.
4. **Status salah.** Pindahkan kantong lain ke cold storage, lalu ajukan pembatalan → `INVALID_WASTE_BAG_STATUS`.
5. **Sudah masuk batch.** Jalankan `PATCH /api/v1/waste/temporary-store` pada kantong lain, lalu ajukan pembatalan → `WASTE_BAG_ALREADY_GROUPED`. Ulangi juga skenario balapan: ajukan pembatalan saat kantong masih bebas, lalu paksa kantong masuk batch lewat SQL langsung, lalu setujui pengajuannya → harus ditolak oleh validasi ulang di dalam transaksi, bukan menghapus kantong yang sudah bergrup.
5. **Lintas entitas.** Ajukan dari entitas lain → 403 `FORBIDDEN_ENTITY_MISMATCH`.
6. **Penguncian.** Seluruh endpoint di tabel 4.1 harus menolak dengan **status HTTP 4xx** (ini yang membuktikan perbaikan pemetaan error). Endpoint follow-up-treatment harus menghilangkan kantong dari daftar, bukan error.
7. **Tolak.** Tanpa alasan → 400. Dengan alasan → 200, kolom penolakan terisi, audit `..._REJECTED`. Ulangi langkah 6 — semuanya harus berhasil sekarang.
8. **Setujui.** Setelah 200, verifikasi: `deleted_at` terisi, `deleted_by` = `users.id` approver, `waste_status` tetap `IN_TEMPORARY_STORAGE`, `waste_treatment_group_id` tetap `NULL`, QR sudah bersuffix, seluruh baris audit lama sudah pindah ke QR bersuffix, dan audit `..._APPROVED` ada. **Bila baris audit itu hilang**, aturan metadata inline dilanggar dan pesannya ter-`nack` — cek log aplikasi.
9. **Daftar ulang QR.** Scan QR yang sama → tersedia. Enter-weight dengan QR itu → **201, bukan 500**. Verifikasi ada dua baris `waste_bag`: satu hidup dengan QR asli, satu terhapus dengan QR bersuffix. Riwayat audit QR asli hanya memuat kantong baru. Batalkan kantong kedua untuk membuktikan suffix dengan id berbeda tidak bentrok.
10. **Idempoten dan race.** Konfirmasi kedua kali → `REQUEST_ALREADY_PROCESSED`, `deleted_at` tidak berubah. Dua konfirmasi bersamaan → tepat satu yang 200.
11. **Kedaluwarsa.** Majukan `expires_at` ke masa lalu, jalankan cron. Cek `status='EXPIRED'`, audit `..._EXPIRED`, dan kantong kembali bisa diproses. Buat 3+ baris kedaluwarsa sekaligus untuk membuktikan loop menguras semuanya.
12. **Gating role.** Konfirmasi memakai token Operator → 403. Konfirmasi sebagai Admin HF entitas lain → 403.
13. **Build.** `npm run build` dan `npm run format` bersih.
