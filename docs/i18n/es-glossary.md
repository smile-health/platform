# Glosarium Spanyol SMILE Health

Acuan istilah untuk web, backend, dan mobile. Kode bahasa `es` (browser `es-ES`). Spanyol netral Amerika Latin yang
juga wajar di Spanyol. Sumber istilah: publikasi berbahasa Spanyol dari OPS/OMS (Programa Ampliado de Inmunización,
cadena de frío, gestión de residuos), UNICEF, dan kementerian kesehatan negara berbahasa Spanyol.

## Aturan gaya

- Sapaan formal **usted**: Seleccione, Ingrese, Verifique. Jangan memakai tú, vos, atau vosotros.
- Tombol dan menu: infinitif (Guardar, Agregar, Eliminar, Descargar). Judul: kata benda (Lista de pedidos) atau
  infinitif (Crear pedido). Tanpa titik.
- Kapital hanya di huruf pertama dan nama diri (sentence case): Lista de pedidos, bukan Lista de Pedidos.
- Placeholder isian: Ingrese… / Seleccione…. Validasi: «{field} es obligatorio» ditulis netral gender kalau bisa:
  «El campo {field} es obligatorio».
- Pesan sukses: Pedido creado correctamente. / El pedido se creó correctamente. Pesan gagal: No se pudo crear el pedido.
  Konfirmasi: ¿Desea eliminar este pedido?
- Tanda tanya dan seru selalu berpasangan (¿…?, ¡…!). Kutipan memakai «». Aksen wajib lengkap, juga di huruf besar.
- Bahasa Spanyol 20-30% lebih panjang dari Inggris. Tombol, tab, dan kolom tabel memakai bentuk paling pendek yang jelas
  (Cant., Mín., Máx., N.º). Artikel boleh dihilangkan di label: Fecha de envío, bukan La fecha del envío.
- Angka memakai digit Latin. Tanggal hari-bulan-tahun; nama bulan huruf kecil: 25 dic 2026.
- Placeholder (`{{name}}`, `{field}`), tag HTML, `\n`, dan struktur ICU (`{count, plural, one {…} other {…}}`) tidak
  boleh berubah. Bentuk jamak CLDR: `_one`, `_many` (1 000 000), `_other`.
- Tidak diterjemahkan: SMILE, WMS, BPOM, PQS, KFA, ASIK, SatuSehat, GPS, ID, SKU, NIB, NIK, IoT, nama
  provinsi/fasilitas/merek. QR → código QR.
- Akronim program nasional ditaruh dalam kurung setelah terjemahan: Mes de Inmunización Escolar (BIAS).
- Kata yang berbeda antarwilayah: pilih yang dipahami di semua tempat (Ingresar, teléfono, vehículo, correo
  electrónico). Hindari computadora/ordenador (dispositivo), celular/móvil untuk telepon (teléfono).

## Kata yang mudah tertukar

| Inggris | Keputusan | Alasan |
|---|---|---|
| Asset | equipo | «Activo» juga berarti "aktif" dan sering muncul di kolom status. |
| Disposal (pemusnahan) | destrucción | «Eliminar» dipakai untuk tombol hapus. |
| Discard (pembuangan) | descarte | Dibedakan dari destrucción. |
| Residue (sisa hasil olahan) | remanente | «Residuo» dipakai untuk limbah. |
| Expired / Expired date / Exp / ED (label tanggal) | Fecha de vencimiento / Vence | Label tanggal, bukan status. |
| Expired (status) | Vencido | Hanya untuk keadaan sudah lewat. |
| Customer (penerima order) | destinatario | Penerima barang, bukan pembeli. |

## Organisasi dan wilayah

| Inggris | Indonesia | Spanyol |
|---|---|---|
| Entity | Entitas | entidad |
| Entity tag | Tag entitas | etiqueta de entidad |
| Health facility / Healthcare facility | Faskes | establecimiento de salud |
| Community health center | Puskesmas | centro de salud (Puskesmas) |
| Sub-community health center | Pustu | puesto de salud auxiliar (Pustu) |
| Community health post | Posyandu | puesto comunitario de salud (Posyandu) |
| Hospital / Clinic | RS / Klinik | hospital / clínica |
| Ministry of Health | Kemenkes | Ministerio de Salud |
| Provincial Health Office | Dinkes Provinsi | Dirección Provincial de Salud |
| City/District Health Office | Dinkes Kab/Kota | Dirección de Salud de ciudad/distrito |
| Port Health Office | KKP | Oficina de Sanidad Portuaria |
| Province | Provinsi | provincia |
| Regency / City / District | Kabupaten / Kota | distrito / ciudad (gabungan: ciudad/distrito) |
| Sub-district | Kecamatan | subdistrito |
| Village | Desa/Kelurahan | aldea |
| Vendor / Sender (pengirim order) | Penyedia | proveedor |
| Supplier (vendor aset, perusahaan) | Pemasok | proveedor |
| Customer / Receiver (penerima order) | Pelanggan | destinatario |
| Third party | Pihak ketiga | tercero |
| Manufacturer | Manufaktur | fabricante |
| User / Role | Pengguna / Peran | usuario / rol |
| Program | Program | programa |
| Activity | Kegiatan | actividad |
| Beneficiary | Penerima manfaat | beneficiario |

## Material dan stok

| Inggris | Indonesia | Spanyol |
|---|---|---|
| Material | Material | insumo |
| Material type / subtype / group | Jenis / Subjenis / Kelompok | tipo / subtipo / grupo de insumo |
| Material level / hierarchy | Level / Hirarki | nivel / jerarquía de insumo |
| Product template | Template produk | plantilla de producto |
| Product variant / Trademark material | Varian produk / Merek dagang | variante de producto |
| Item | Barang / Item | artículo |
| Companion material | Material pendamping | insumo complementario |
| Batch / Batch code, Batch number | Batch / Kode batch | lote / número de lote |
| Expired date (label) | Tanggal kedaluwarsa | fecha de vencimiento (sempit: Vence) |
| Production date | Tanggal produksi | fecha de fabricación |
| Stock | Stok | existencias |
| Stock on hand / Available stock | Stok tersedia | existencias actuales / existencias disponibles |
| Allocated stock | Stok teralokasi | existencias asignadas |
| Remaining stock / Closing stock | Sisa stok / Stok akhir | existencias restantes / existencias finales |
| Opening stock | Stok awal | existencias iniciales |
| Min / Max | Min / Maks | mín. / máx. |
| Low stock / Overstock / Zero stock, Stock out | Stok kurang / berlebih / kosong | existencias bajas / exceso de existencias / sin existencias |
| Buffer (stock) | Buffer / Penyangga | reserva |
| Stock taking / Stock opname | Stok opname | inventario físico |
| Reconciliation | Rekonsiliasi | conciliación |
| Stock book / Stock card | Buku / Kartu stok | libro / tarjeta de existencias |
| Unit / Unit of consumption / of distribution | Satuan / Satuan konsumsi / distribusi | unidad / unidad de consumo / unidad de distribución |
| Pieces per unit / Multiple | Isi per kemasan / Kelipatan | piezas por unidad / múltiplo |
| Dose / Vial / Ampoule | Dosis / Vial / Ampul | dosis / vial / ampolla |
| Budget source / Budget year | Sumber / Tahun anggaran | fuente de financiamiento / año presupuestario |
| Price / Total price | Harga / Total harga | precio / precio total |
| Quantity / Qty | Kuantitas / Jumlah | cantidad / cant. |
| Warehouse | Gudang | almacén |

## Transaksi, pesanan, pemusnahan

| Inggris | Indonesia | Spanyol |
|---|---|---|
| Transaction | Transaksi | transacción |
| Issue | Pengeluaran | salida |
| Receive / Receipt | Penerimaan | recepción |
| Discard | Pembuangan | descarte |
| Cancellation of discard | Pembatalan pembuangan | anulación de descarte |
| Add stock / Remove stock (Reduce) | Penambahan / Pengurangan | aumento / reducción de existencias |
| Return | Pengembalian | devolución |
| Consumption | Konsumsi | consumo |
| Transfer stock | Transfer stok | transferencia de existencias |
| Last mile | Last mile | última milla |
| Order | Pesanan | pedido |
| Regular / Central distribution / Relocation / Return | Reguler / Distribusi pusat / Relokasi / Pengembalian | regular / distribución central / reubicación / devolución |
| Order status: Draft, Pending, Confirmed, Validated | | borrador, pendiente, confirmado, validado |
| Order status: Allocated, Shipped, Fulfilled, Cancelled | | asignado, enviado, completado, cancelado |
| Allocate / Allocation | Alokasi | asignar / asignación |
| Shipment / Delivery | Pengiriman | envío / entrega |
| Delivery number / Delivery note | Surat jalan | número / nota de entrega |
| Received date / Actual shipment | | fecha de recepción / fecha real de envío |
| Required date / Needed by | Tanggal dibutuhkan | fecha requerida |
| Purchase order / Contract number | PO / Nomor kontrak | orden de compra / número de contrato |
| Disposal | Pemusnahan | destrucción |
| Self disposal | Pemusnahan mandiri | destrucción propia |
| Disposal shipment / instruction | Pengiriman / Instruksi pemusnahan | envío para destrucción / instrucción de destrucción |
| Official report (berita acara) | BAP / Berita acara | acta |
| Recall | Penarikan | retiro del mercado |

## Perencanaan dan Komitmen Tahunan

| Inggris | Indonesia | Spanyol |
|---|---|---|
| Annual commitment | Komitmen tahunan | compromiso anual |
| Realization | Realisasi | ejecución |
| Allocation sent / not sent | Alokasi terkirim / belum | asignación enviada / no enviada |
| Buffer sent / not sent | Buffer terkirim / belum | reserva enviada / no enviada |
| Central buffer receipt | Penerimaan buffer pusat | recepción de reserva central |
| Annual needs | Kebutuhan tahunan | necesidades anuales |
| Annual planning / Program plan | Perencanaan tahunan / Rencana program | planificación anual / plan del programa |
| Target (orang) / Target (angka) | Sasaran / Target | población objetivo / meta |
| Target group | Kelompok sasaran | grupo objetivo |
| Microplanning | Mikroplaning | microplanificación |
| Substitution / Ratio | Substitusi / Rasio | sustitución / proporción |
| Approve / Reject / Revise / Verify | Setujui / Tolak / Revisi / Verifikasi | aprobar / rechazar / revisar / verificar |
| Desk review (desk) | Desk | revisión documental |

## Imunisasi dan rantai dingin

| Inggris | Indonesia | Spanyol |
|---|---|---|
| Immunization / Vaccination | Imunisasi / Vaksinasi | inmunización / vacunación |
| Routine immunization | Rutin | inmunización sistemática (label pendek: Rutina) |
| Outbreak / Outbreak response immunization | Wabah / ORI | brote / inmunización de respuesta a brotes (ORI) |
| Campaign | Kampanye | campaña |
| School immunization month | BIAS | Mes de Inmunización Escolar (BIAS) |
| Vaccine-preventable diseases | PD3I | enfermedades prevenibles por vacunación (EPV) |
| Adverse event following immunization | KIPI | evento supuestamente atribuible a la vacunación o inmunización (ESAVI) |
| Vaccine vial monitor (VVM) | VVM | sensor de vial de vacuna (VVM) |
| Open vial / Closed vial | Vial terbuka / tertutup | vial abierto / vial cerrado |
| Diluent | Pelarut | diluyente |
| AD syringe (ADS) | ADS | jeringa autoinutilizable (ADS) |
| Syringe / Dropper / Safety box | Alat suntik / Pipet tetes / Safety box | jeringa / gotero / caja de seguridad |
| Coverage | Cakupan | cobertura |
| Index of use / Wastage | Indeks pemakaian / Wastage | índice de uso / pérdida |
| Surviving infant / Under two years | Bayi bertahan hidup / Baduta | lactante sobreviviente / menor de 2 años |
| Women of reproductive age | WUS | mujer en edad fértil (MEF) |
| Vaccinator | Vaksinator | vacunador |
| Booster / Pre-, Post-exposure prophylaxis | Booster / PrEP, PEP | refuerzo / profilaxis preexposición (PrEP), posexposición (PEP) |
| Outreach / Static service | Luar gedung / Dalam gedung | servicio extramural / intramural |
| Cold chain / equipment (CCE) | Rantai dingin / CCE | cadena de frío / equipo de cadena de frío (CCE) |
| Cold storage (kapasitas) | Cold storage | almacenamiento en frío |
| Refrigerator / Freezer | Kulkas / Freezer | refrigerador / congelador |
| Cold room / Freezer room | Cold room / Freezer room | cámara fría / cámara de congelación |
| Temperature monitoring / excursion | Pemantauan suhu / Ekskursi suhu | monitoreo de temperatura / excursión de temperatura |
| Threshold | Ambang batas | umbral |
| Temperature logger | Logger | registrador de temperatura (sempit: registrador) |
| RTMD | RTMD | dispositivo de monitoreo remoto de temperatura (RTMD) |
| Asset / Asset inventory | Aset / Inventaris aset | equipo / inventario de equipos |
| Asset model / type / vendor | Model / Tipe / Vendor aset | modelo / tipo / proveedor de equipo |
| Working status | Status fungsi | estado de funcionamiento |
| Functional / Not functional / Need repair / Standby | Berfungsi / Tidak / Perlu perbaikan / Standby | operativo / no operativo / requiere reparación / en espera |
| Defrosting | Pencairan bunga es | descongelación |
| Maintenance / Calibration / Warranty | Pemeliharaan / Kalibrasi / Garansi | mantenimiento / calibración / garantía |
| Gross / Net capacity | Kapasitas bruto / neto | capacidad bruta / neta |
| Borrowed / Ownership | Dipinjam / Kepemilikan | en préstamo / propiedad |
| Online / Offline | Online / Offline | en línea / sin conexión |
| Patient | Pasien | paciente |
| Rabies / Dengue / Tuberculosis / HIV / Malaria | | rabia / dengue / tuberculosis / VIH / malaria |

## Limbah medis (WMS)

| Inggris | Indonesia | Spanyol |
|---|---|---|
| Waste management | Pengelolaan limbah | gestión de residuos |
| Medical waste | Limbah medis | residuos médicos |
| Hazardous and toxic waste (B3) | Limbah B3 | residuos peligrosos y tóxicos (B3) |
| Domestic waste | Limbah domestik | residuos domésticos |
| Waste type / group / characteristic | Jenis / Kelompok / Karakteristik | tipo / grupo / característica de residuo |
| Waste classification / specification | Klasifikasi / Spesifikasi | clasificación / especificación de residuos |
| Waste source / Waste bag | Sumber / Kantong limbah | origen de residuos / bolsa de residuos |
| Infectious / Non-infectious | Infeksius / Non infeksius | infeccioso / no infeccioso |
| Sharps / Pathological | Tajam / Patologi | punzocortantes / patológico |
| Pharmaceutical / Chemical / Cytotoxic | Farmasi / Kimia / Sitotoksis | farmacéutico / químico / citotóxico |
| Transporter / Transport | Pengangkut | transportista / transporte |
| Specialized transporter | Pengangkut khusus | transportista especializado |
| Treatment / Treatment provider | Pengolahan / Pengolah | tratamiento / operador de tratamiento |
| Landfill / Landfill operator | Penimbusan / Penimbus | relleno sanitario / operador de relleno sanitario |
| Recycling / Recycler | Pemanfaatan / Pemanfaat | reciclaje / reciclador |
| Residue | Residu | remanente |
| Waste bank | Bank sampah | banco de residuos |
| Incineration / Autoclave / Sterilization | Insinerasi / Autoklaf / Sterilisasi | incineración / autoclave / esterilización |
| Temporary storage / Storage | TPS / Penyimpanan | almacenamiento temporal / almacenamiento |
| Manifest / Logbook | Manifes / Logbook | manifiesto / libro de registro |
| Partnership / Partner | Kerja sama / Mitra | convenio / socio |
| Scale / Weighing / Manual weighing | Timbangan / Timbang / Timbang manual | balanza / pesaje / pesaje manual |
| Waste generation (timbulan) | Timbulan | generación de residuos |
| Handover | Serah terima | entrega |
| Driver / Vehicle / Vehicle number | Sopir / Kendaraan / Nomor kendaraan | conductor / vehículo / matrícula |

## Umum

| Inggris | Spanyol |
|---|---|
| Dashboard | Panel |
| Settings / Global settings | Configuración / Configuración global |
| Save / Cancel / Back / Next / Submit / Close | Guardar / Cancelar / Volver / Siguiente / Enviar / Cerrar |
| Add / Create / Edit / Delete / Remove | Agregar / Crear / Editar / Eliminar / Quitar |
| Search / Filter / Reset / Apply | Buscar / Filtrar / Restablecer / Aplicar |
| Export / Import / Download / Upload | Exportar / Importar / Descargar / Cargar |
| List / Detail / View detail | Lista / Detalle / Ver detalle |
| Active / Inactive | Activo / Inactivo |
| Activate / Deactivate | Activar / Desactivar |
| Created by / Created at / Updated by / Updated at | Creado por / Creado el / Actualizado por / Actualizado el |
| Yes / No / All | Sí / No / Todos |
| No data | Sin datos |
| Log in / Log out / Password / Username | Iniciar sesión / Cerrar sesión / Contraseña / Nombre de usuario |
| Notification | Notificación |
| Reason / Comment / Note | Motivo / Comentario / Nota |
| Status / Type / Name / Description | Estado / Tipo / Nombre / Descripción |
| Address / Phone number / Email | Dirección / Teléfono / Correo electrónico |
| Total / Average / Percentage | Total / Promedio / Porcentaje |
| Region / Location | Región / Ubicación |
| From / To (tanggal) | Desde / Hasta |
| Period / Daily / Weekly / Monthly / Yearly | Período / Diario / Semanal / Mensual / Anual |
| Male / Female | Masculino / Femenino |
| Not applicable (N/A) | N/A |
| Report (dokumen) / Report (tiket insiden) | Informe / Reporte |
| Help desk | Mesa de ayuda |
| Workspace | Espacio de trabajo |
| Lead time (pesanan / limbah) | Plazo de entrega / Tiempo de espera |
| Packing slip | Lista de empaque |
| BAST (berita acara serah terima) | Acta de entrega (BAST) |
| Parent / Child material | Insumo principal / secundario |
| Person in charge | Responsable |
| Cut-off date | Fecha de corte |
