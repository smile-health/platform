# Glosarium Rusia SMILE Health

Acuan istilah untuk web, backend, dan mobile. Sumber istilah: publikasi WHO/UNICEF berbahasa Rusia
(Effective Vaccine Management, IA2030, Global TB Programme, health-care waste). Kode bahasa: `ru`.

## Aturan gaya

- Sapaan formal «вы» huruf kecil. Tidak pakai «ё» (tulis «е»), kutipan pakai «...».
- Tombol dan aksi: infinitif («Сохранить», «Добавить»). Judul halaman dan kolom: kata benda («Добавление заказа»).
- Kapital hanya di huruf pertama kalimat/label, bukan Title Case seperti Inggris.
- Placeholder isian: «Введите ...», «Выберите ...». Wajib isi: «Обязательное поле» / «Укажите ...».
- Pesan sukses/gagal: «Заказ создан», «Не удалось создать заказ».
- Placeholder (`{{name}}`, `{field}`), tag HTML, dan `\n` tidak boleh berubah. Susun kalimat supaya nilai placeholder
  tetap dalam bentuk nominatif: «Поле «{field}» обязательно», «Всего: {{total}}» (menghindari kasus dan bentuk jamak).
- Tidak diterjemahkan: SMILE, WMS, BPOM, PQS, KFA, ASIK, SatuSehat, GPS, QR, ID, SKU, nama provinsi/fasilitas.
- Akronim program nasional ditaruh dalam kurung setelah terjemahan: «Месяц школьной иммунизации (BIAS)».
- Label tabel, menu, dan tombol dibuat sependek mungkin; teks Rusia rata-rata 15-30% lebih panjang.

## Organisasi dan wilayah

| Inggris | Indonesia | Rusia |
|---|---|---|
| Entity | Entitas | Организация |
| Entity tag | Tag entitas | Тег организации |
| Health facility | Faskes | Медицинское учреждение |
| Community health center | Puskesmas | Центр здоровья (Puskesmas) |
| Sub-community health center | Pustu | Филиал центра здоровья |
| Community health post | Posyandu | Пункт здоровья (Posyandu) |
| Hospital / Clinic | RS / Klinik | Больница / Клиника |
| Ministry of Health | Kemenkes | Министерство здравоохранения |
| Provincial Health Office | Dinkes Provinsi | Управление здравоохранения провинции |
| City/District Health Office | Dinkes Kab/Kota | Управление здравоохранения города/округа |
| Port Health Office | KKP | Портовая санитарная служба |
| Province | Provinsi | Провинция |
| Regency / District / City | Kabupaten / Kota | Округ / Город («Город/округ») |
| Sub-district | Kecamatan | Подокруг |
| Village | Desa/Kelurahan | Деревня |
| Vendor / Supplier | Penyedia | Поставщик |
| Customer | Pelanggan | Получатель |
| Third party | Pihak ketiga | Третья сторона |
| Manufacturer | Manufaktur | Производитель |
| User / Role | Pengguna / Peran | Пользователь / Роль |
| Program | Program | Программа |
| Activity | Kegiatan | Мероприятие |

## Logistik dan stok

| Inggris | Indonesia | Rusia |
|---|---|---|
| Material | Material | Материал |
| Trademark material | Material merek dagang | Торговое наименование |
| Batch | Batch | Серия (jangan «партия») |
| Expiry date / Expired | Tgl kedaluwarsa / Kedaluwarsa | Срок годности / Срок годности истек («С истекшим сроком») |
| Production date | Tanggal produksi | Дата производства |
| Stock | Stok | Запас («Запасы» sebagai judul) |
| Stock on hand | Stok tersedia (total) | Запас в наличии |
| Available stock | Stok tersedia | Доступный запас |
| Allocated stock | Stok teralokasi | Зарезервированный запас |
| In transit | Dalam pengiriman | В пути |
| Low stock / Overstock | Stok menipis / berlebih | Низкий запас / Избыточный запас |
| Stock out / Zero stock | Stok habis | Отсутствие запаса / Нулевой запас |
| Buffer stock | Stok penyangga | Резервный запас |
| Min / Max | Min / Maks | Мин. / Макс. |
| Stock taking / Stock opname / Stock count | Stok opname | Инвентаризация |
| Reconciliation | Rekonsiliasi | Сверка |
| Order | Pesanan | Заказ |
| Request / Distribution / Return | Permintaan / Distribusi / Pengembalian | Заявка / Распределение / Возврат |
| Central distribution | Distribusi pusat | Централизованное распределение |
| Relocation | Relokasi | Перераспределение |
| Pending / Confirmed / Allocated | Tertunda / Dikonfirmasi / Dialokasikan | В ожидании / Подтвержден / Зарезервирован |
| Shipped / Fulfilled / Cancelled | Dikirim / Terpenuhi / Dibatalkan | Отправлен / Выполнен / Отменен |
| Transaction | Transaksi | Операция |
| Issue | Pengeluaran | Выдача |
| Receive / Receipt | Penerimaan | Получение |
| Add stock / Remove stock | Tambah stok / Kurangi stok | Пополнение запаса / Уменьшение запаса |
| Transfer stock | Transfer stok | Передача запаса |
| Consumption | Konsumsi | Расход |
| Last mile (distribusi akhir) | Distribusi akhir | Конечное распределение |
| Discard (pembuangan) | Pembuangan | Списание |
| Cancellation of discard | Pembatalan pembuangan | Отмена списания |
| Disposal / Extermination (pemusnahan) | Pemusnahan | Уничтожение |
| Self disposal | Pemusnahan mandiri | Самостоятельное уничтожение |
| Disposal instruction | Instruksi pemusnahan | Распоряжение об уничтожении |
| Handover report (BAST) | Berita acara serah terima | Акт приема-передачи (BAST) |
| Budget source | Sumber anggaran | Источник финансирования |
| Lead time | Waktu tunggu | Срок поставки |
| Annual needs / commitment / realization | Kebutuhan / Komitmen / Realisasi tahunan | Годовая потребность / Годовое обязательство / Исполнение |
| Unit of distribution / consumption | Satuan distribusi / pemberian | Единица распределения / расхода |
| Dose / Vial / Ampoule | Dosis / Vial / Ampul | Доза / Флакон / Ампула |
| Broken / Damaged / Frozen | Pecah / Rusak / Beku | Разбито / Повреждено / Заморожено |

## Imunisasi dan rantai dingin

| Inggris | Indonesia | Rusia |
|---|---|---|
| Immunization / Vaccination | Imunisasi / Vaksinasi | Иммунизация / Вакцинация |
| Routine immunization | Rutin | Плановая иммунизация |
| Outbreak | Wabah | Вспышка |
| Outbreak response immunization | ORI | Иммунизация в ответ на вспышку (ORI) |
| School immunization month | BIAS | Месяц школьной иммунизации (BIAS) |
| Vaccine-preventable diseases | PD3I | Вакциноуправляемые болезни |
| Vaccine vial monitor (VVM) | VVM | Флаконный термоиндикатор (VVM) |
| Open vial | Vial terbuka | Вскрытый флакон |
| Diluent | Pelarut | Растворитель |
| AD syringe (ADS) | ADS | Саморазрушающийся шприц (СР-шприц) |
| Safety box | Safety box | Коробка безопасной утилизации (КБУ) |
| Coverage / Target | Cakupan / Sasaran | Охват / Целевой показатель; target group: Целевая группа |
| Surviving infant | Bayi bertahan hidup | Выжившие младенцы |
| Under two years | Baduta | Дети до 2 лет |
| Women of reproductive age | WUS | Женщины репродуктивного возраста |
| Vaccinator | Vaksinator | Вакцинатор |
| Cold chain | Rantai dingin | Холодовая цепь |
| Cold chain equipment (CCE) | CCE | Оборудование холодовой цепи |
| Cold storage | Cold storage | Холодильное хранение (unit: холодильное оборудование) |
| Cold storage capacity | Kapasitas cold storage | Емкость холодильного хранения |
| Refrigerator / Freezer | Kulkas / Freezer | Холодильник / Морозильник |
| Cold room / Freezer room | Cold room / Freezer room | Холодильная камера / Морозильная камера |
| Temperature monitoring | Pemantauan suhu | Мониторинг температуры |
| Temperature excursion | Ekskursi suhu | Температурное отклонение |
| Temperature logger | Logger | Регистратор температуры |
| RTMD | RTMD | Устройство дистанционного мониторинга температуры (RTMD) |
| Asset / Asset inventory | Aset / Inventaris aset | Оборудование / Реестр оборудования |
| Maintenance / Calibration | Pemeliharaan / Kalibrasi | Техобслуживание / Калибровка |
| Patient / Beneficiary | Pasien / Penerima manfaat | Пациент / Бенефициар |

## Limbah medis (WMS)

| Inggris | Indonesia | Rusia |
|---|---|---|
| Waste management | Pengelolaan limbah | Управление отходами |
| Medical waste | Limbah medis | Медицинские отходы |
| Hazardous and toxic waste (B3) | Limbah B3 | Опасные и токсичные отходы (B3) |
| Domestic waste | Limbah domestik | Бытовые отходы |
| Waste type / group / characteristic | Jenis / Kelompok / Karakteristik | Тип / Группа / Характеристика отходов |
| Waste source | Sumber limbah | Источник отходов |
| Waste bag | Kantong limbah | Мешок с отходами |
| Infectious / Non-infectious | Infeksius / Non infeksius | Инфекционные / Неинфекционные |
| Sharps / Pathological | Tajam / Patologi | Острые предметы / Патологоанатомические |
| Pharmaceutical / Chemical / Cytotoxic | Farmasi / Kimia / Sitotoksis | Фармацевтические / Химические / Цитотоксические |
| Transporter | Pengangkut | Перевозчик |
| Treatment (limbah) | Pengolahan | Обезвреживание |
| Landfill | Penimbusan | Захоронение (lokasi: полигон) |
| Recycler / Recycling | Pemanfaat | Переработчик / Переработка |
| Waste bank | Bank sampah | Банк отходов |
| Incineration / Autoclave / Sterilization | Insinerasi / Autoklaf / Sterilisasi | Сжигание / Автоклав / Стерилизация |
| Temporary storage | TPS | Временное хранение |
| Manifest | Manifes | Манифест |
| Logbook | Logbook | Журнал учета |
| Partnership / Partner | Kerja sama / Mitra | Партнерство / Партнер |
| Scale / Manual weighing | Timbangan / Timbang manual | Весы / Ручное взвешивание |
| Waste generation (timbulan) | Timbulan | Образование отходов |

## Umum

| Inggris | Rusia |
|---|---|
| Dashboard | Панель мониторинга |
| Settings | Настройки |
| Save / Cancel / Back / Next | Сохранить / Отмена / Назад / Далее |
| Add / Edit / Delete / Remove | Добавить / Изменить / Удалить / Убрать |
| Search / Filter / Reset / Apply | Поиск / Фильтр / Сбросить / Применить |
| Export / Import / Download / Upload | Экспорт / Импорт / Скачать / Загрузить |
| Active / Inactive | Активно / Неактивно (user: Активен / Неактивен) |
| Created by / Updated at | Создал / Обновлено |
| Yes / No | Да / Нет |
| No data | Нет данных |
| Log in / Log out / Password | Войти / Выйти / Пароль |
| Notification | Уведомление |
| Quantity | Количество |
| Reason | Причина |
| Status / Type / Name / Description | Статус / Тип / Наименование (orang: Имя) / Описание |
