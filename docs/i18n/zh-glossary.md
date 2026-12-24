# Glosarium Cina SMILE Health

Acuan istilah untuk web, backend, dan mobile. Aksara sederhana, kode bahasa `zh` (browser `zh-CN`). Sumber istilah:
publikasi WHO/UNICEF berbahasa Cina (免疫规划, 有效疫苗管理, 全球结核病规划, 医疗废物管理) dan istilah gudang farmasi
yang lazim di Tiongkok.

## Aturan gaya

- Sapaan formal «您», dipakai seperlunya. Permintaan memakai «请…».
- Tombol dan aksi: kata kerja pendek (保存, 添加, 导出). Judul halaman: kata kerja + objek (添加订单) atau kata benda (订单列表).
- Tanda baca lebar penuh: ，。：；？！（）“”、… Titik tidak dipakai di label, judul, dan tombol; dipakai di kalimat penuh.
- Tidak ada spasi antara huruf Cina dan huruf Latin, angka, atau placeholder: 共{{total}}条, 添加SMILE用户.
  Spasi hanya di antara kata Latin (Global Fund) dan antara angka dan satuan Latin (0.5 ml).
- Angka memakai digit Latin (1,000), bukan 一二三, kecuali kata tetap (第三方).
- Placeholder isian: 请输入…, 请选择…. Wajib isi: {field}为必填项 / 请填写….
- Pesan sukses/gagal: 订单已创建, 创建订单失败.
- Placeholder (`{{name}}`, `{field}`), tag HTML, `\n`, dan struktur ICU (`{count, plural, one {…} other {…}}`) tidak boleh berubah.
  Bahasa Cina tidak punya bentuk jamak, tetapi key `_one` dan `_other` tetap diisi, dan cabang ICU tetap lengkap.
- Kata bilangan: 张 (订单, 单据), 个 (机构, 物资, 批次), 条 (记录), 剂 (dosis), 瓶 (vial), 袋 (kantong limbah), 名 (用户, 患者).
- Tidak diterjemahkan: SMILE, WMS, BPOM, PQS, KFA, ASIK, SatuSehat, GPS, QR → 二维码 (kode QR), ID, SKU, NIB, NIK, nama
  provinsi/fasilitas/merek.
- Akronim program nasional ditaruh dalam kurung setelah terjemahan: 学校免疫接种月（BIAS）.

## Organisasi dan wilayah

| Inggris | Indonesia | Cina |
|---|---|---|
| Entity | Entitas | 机构 |
| Entity tag | Tag entitas | 机构标签 |
| Health facility / Healthcare facility | Faskes | 医疗卫生机构 |
| Community health center | Puskesmas | 社区卫生中心（Puskesmas） |
| Sub-community health center | Pustu | 社区卫生分中心 |
| Community health post | Posyandu | 社区卫生服务站（Posyandu） |
| Hospital / Clinic | RS / Klinik | 医院 / 诊所 |
| Ministry of Health | Kemenkes | 卫生部 |
| Provincial Health Office | Dinkes Provinsi | 省卫生厅 |
| City/District Health Office | Dinkes Kab/Kota | 市/县卫生局 |
| Port Health Office | KKP | 口岸卫生办公室 |
| Province | Provinsi | 省 |
| Regency / City / District | Kabupaten / Kota | 县 / 市 (gabungan: 市/县) |
| Sub-district | Kecamatan | 区 |
| Village | Desa/Kelurahan | 村 |
| Vendor / Sender (pengirim order) | Penyedia | 供货方 |
| Supplier (vendor aset, perusahaan) | Pemasok | 供应商 |
| Customer / Receiver (penerima order) | Pelanggan | 收货方 |
| Third party | Pihak ketiga | 第三方 |
| Manufacturer | Manufaktur | 生产商 |
| User / Role | Pengguna / Peran | 用户 / 角色 |
| Program | Program | 项目 |
| Activity | Kegiatan | 活动 |
| PIC / Person in charge | Penanggung jawab | 负责人 |

## Logistik dan stok

| Inggris | Indonesia | Cina |
|---|---|---|
| Material | Material | 物资 |
| Trademark material | Material merek dagang | 商品名物资 |
| Material hierarchy / Parent / Child | Hirarki material | 物资层级 / 上级物资 / 下级物资 |
| Batch / Batch number | Batch / Nomor batch | 批次 / 批号 |
| Expiry date / Expired / Near expired | Tgl kedaluwarsa / Kedaluwarsa | 有效期 / 已过期 / 近效期 |
| Production date | Tanggal produksi | 生产日期 |
| Stock | Stok | 库存 |
| Stock on hand | Stok tersedia (total) | 现有库存 |
| Available stock | Stok tersedia | 可用库存 |
| Allocated stock | Stok teralokasi | 已分配库存 |
| Opening / Closing / Remaining stock | Stok awal / akhir / sisa | 期初库存 / 期末库存 / 剩余库存 |
| In transit | Dalam pengiriman | 在途 |
| Low stock / Overstock | Stok menipis / berlebih | 库存不足 / 库存过多 |
| Stock out / Zero stock | Stok habis | 缺货 / 零库存 |
| Buffer stock | Stok penyangga | 缓冲库存 |
| Min / Max | Min / Maks | 最小值 / 最大值 (stok: 最低 / 最高库存) |
| Stock taking / Stock opname / Stock count | Stok opname | 库存盘点 |
| Reconciliation | Rekonsiliasi | 核对 |
| Discrepancy / Difference | Selisih | 差异 |
| Order | Pesanan | 订单 |
| Request (tipe order) | Permintaan | 申领 |
| Distribution (tipe order) | Distribusi | 分发 |
| Return (tipe order) | Pengembalian | 退回 |
| Central distribution | Distribusi pusat | 中央分发 |
| Relocation | Relokasi | 调拨 |
| Pending / Confirmed / Allocated | Tertunda / Dikonfirmasi / Dialokasikan | 待处理 / 已确认 / 已分配 |
| Shipped / Fulfilled / Cancelled | Dikirim / Terpenuhi / Dibatalkan | 已发货 / 已完成 / 已取消 |
| Draft / Validated / Approved / Rejected | Draf / Tervalidasi / Disetujui / Ditolak | 草稿 / 已验证 / 已批准 / 已拒绝 |
| Transaction | Transaksi | 出入库 (catatannya: 出入库记录; jenisnya: 出入库类型) |
| Issue | Pengeluaran | 发放 |
| Receive / Receipt | Penerimaan | 接收 |
| Add stock / Remove stock | Tambah stok / Kurangi stok | 增加库存 / 减少库存 |
| Transfer stock | Transfer stok | 库存转移 |
| Consumption | Konsumsi | 消耗 |
| Last mile (distribusi akhir) | Distribusi akhir | 末端分发 |
| Discard (pembuangan) | Pembuangan | 报废 |
| Cancellation of discard | Pembatalan pembuangan | 取消报废 |
| Disposal / Extermination (pemusnahan) | Pemusnahan | 销毁 |
| Self disposal | Pemusnahan mandiri | 自行销毁 |
| Disposal instruction | Instruksi pemusnahan | 销毁指令 |
| Disposal shipment | Pengiriman pemusnahan | 销毁运送 |
| Handover report (BAST) | Berita acara serah terima | 交接单（BAST） |
| Minutes / Report document (berita acara) | Berita acara | 记录单 |
| Budget source / Budget year | Sumber anggaran / Tahun anggaran | 资金来源 / 预算年度 |
| Lead time | Waktu tunggu | 供货周期 |
| Annual needs / commitment / realization | Kebutuhan / Komitmen / Realisasi tahunan | 年度需求 / 年度承诺 / 执行情况 |
| Annual planning / Microplanning | Perencanaan tahunan | 年度计划 / 微计划 |
| Unit of distribution / consumption | Satuan distribusi / pemberian | 分发单位 / 使用单位 |
| Pieces per unit | Isi per kemasan | 每包装数量 |
| Dose / Vial / Ampoule | Dosis / Vial / Ampul | 剂 / 瓶 / 安瓿 |
| Broken / Damaged / Frozen | Pecah / Rusak / Beku | 破碎 / 损坏 / 冻结 |
| Recommendation | Rekomendasi | 建议数量 |

## Imunisasi dan rantai dingin

| Inggris | Indonesia | Cina |
|---|---|---|
| Immunization / Vaccination | Imunisasi / Vaksinasi | 免疫接种 / 疫苗接种 |
| Routine immunization | Rutin | 常规免疫 |
| Outbreak | Wabah | 疫情暴发 |
| Outbreak response immunization | ORI | 疫情应对接种（ORI） |
| Campaign | Kampanye | 群体接种活动 |
| School immunization month | BIAS | 学校免疫接种月（BIAS） |
| Vaccine-preventable diseases | PD3I | 疫苗可预防疾病 |
| Vaccine vial monitor (VVM) | VVM | 疫苗瓶温度标签（VVM） |
| Open vial / Closed vial | Vial terbuka / tertutup | 已开瓶 / 未开瓶 |
| Diluent | Pelarut | 稀释液 |
| AD syringe (ADS) | ADS | 自毁型注射器（ADS） |
| Safety box | Safety box | 安全盒 |
| Coverage / Target | Cakupan / Sasaran | 接种率 (umum: 覆盖率) / 目标 |
| Target group | Kelompok sasaran | 目标人群 |
| Index of use / Wastage | Indeks pemakaian / Wastage | 使用指数 / 损耗 |
| Surviving infant | Bayi bertahan hidup | 存活婴儿 |
| Under two years | Baduta | 2岁以下儿童 |
| Women of reproductive age | WUS | 育龄妇女 |
| Vaccinator | Vaksinator | 接种人员 |
| Cold chain / equipment (CCE) | Rantai dingin / CCE | 冷链 / 冷链设备 |
| Cold storage | Cold storage | 冷藏设备 (kapasitas: 冷藏容量) |
| Refrigerator / Freezer | Kulkas / Freezer | 冰箱 / 冷冻柜 |
| Cold room / Freezer room | Cold room / Freezer room | 冷藏库 / 冷冻库 |
| Temperature monitoring / excursion | Pemantauan suhu / Ekskursi suhu | 温度监测 / 温度异常 |
| Temperature logger | Logger | 温度记录仪 |
| RTMD | RTMD | 远程温度监测设备（RTMD） |
| Asset / Asset inventory | Aset / Inventaris aset | 资产 / 资产清单 |
| Asset model / type | Model / Tipe aset | 资产型号 / 资产类型 |
| Working status / Functional / Not functional | Status fungsi | 运行状态 / 正常 / 故障 |
| Maintenance / Calibration | Pemeliharaan / Kalibrasi | 维护 / 校准 |
| Warranty | Garansi | 保修 |
| Patient / Beneficiary | Pasien / Penerima manfaat | 患者 / 受益人 |
| Rabies / Dengue / Tuberculosis / HIV / Malaria | | 狂犬病 / 登革热 / 结核病 / 艾滋病毒 / 疟疾 |

## Limbah medis (WMS)

| Inggris | Indonesia | Cina |
|---|---|---|
| Waste management | Pengelolaan limbah | 废物管理 |
| Medical waste | Limbah medis | 医疗废物 |
| Hazardous and toxic waste (B3) | Limbah B3 | 危险有毒废物（B3） |
| Domestic waste | Limbah domestik | 生活垃圾 |
| Waste type / group / characteristic | Jenis / Kelompok / Karakteristik | 废物类型 / 废物类别 / 废物特性 |
| Waste classification / specification | Klasifikasi / Spesifikasi | 废物分类 / 废物规格 |
| Waste source | Sumber limbah | 废物来源 |
| Waste bag | Kantong limbah | 废物袋 |
| Infectious / Non-infectious | Infeksius / Non infeksius | 感染性 / 非感染性 |
| Sharps / Pathological | Tajam / Patologi | 锐器 / 病理性 |
| Pharmaceutical / Chemical / Cytotoxic | Farmasi / Kimia / Sitotoksis | 药物性 / 化学性 / 细胞毒性 |
| Transporter / Transport | Pengangkut | 运输方 / 运输 |
| Treatment (limbah) | Pengolahan / Pengolah | 处理 / 处理方 |
| Landfill | Penimbusan / Penimbus | 填埋 / 填埋方 |
| Recycler / Recycling | Pemanfaat | 回收方 / 回收利用 |
| Residue | Residu | 残余物 |
| Waste bank | Bank sampah | 废物银行 |
| Incineration / Autoclave / Sterilization | Insinerasi / Autoklaf / Sterilisasi | 焚烧 / 高压灭菌 / 灭菌 |
| Temporary storage / Storage | TPS / Penyimpanan | 暂存 / 贮存 |
| Manifest | Manifes | 转移联单 |
| Logbook | Logbook | 台账 |
| Partnership / Partner | Kerja sama / Mitra | 合作 / 合作方 |
| Scale / Weighing / Manual weighing | Timbangan / Timbang / Timbang manual | 电子秤 / 称重 / 手动称重 |
| Waste generation (timbulan) | Timbulan | 废物产生量 |
| Handover | Serah terima | 交接 |
| Driver / Vehicle / Vehicle number | Sopir / Kendaraan / Nomor kendaraan | 司机 / 车辆 / 车牌号 |

## Umum

| Inggris | Cina |
|---|---|
| Dashboard | 仪表板 |
| Settings / Global settings | 设置 / 全局设置 |
| Save / Cancel / Back / Next / Submit / Close | 保存 / 取消 / 返回 / 下一步 / 提交 / 关闭 |
| Add / Create / Edit / Delete / Remove | 添加 / 创建 / 编辑 / 删除 / 移除 |
| Search / Filter / Reset / Apply | 搜索 / 筛选 / 重置 / 应用 |
| Export / Import / Download / Upload | 导出 / 导入 / 下载 / 上传 |
| Detail / View detail | 详情 / 查看详情 |
| Active / Inactive | 启用 / 停用 |
| Activate / Deactivate | 启用 / 停用 |
| Created by / Created at / Updated by / Updated at | 创建人 / 创建时间 / 更新人 / 更新时间 |
| Yes / No | 是 / 否 |
| No data | 暂无数据 |
| Log in / Log out / Password / Username | 登录 / 退出登录 / 密码 / 用户名 |
| Notification | 通知 |
| Quantity / Qty | 数量 |
| Reason / Comment / Note | 原因 / 备注 (komentar diskusi: 评论) / 备注 |
| Status / Type / Name / Description | 状态 / 类型 / 名称 (orang: 姓名) / 描述 |
| Address / Phone number / Email | 地址 / 电话号码 / 电子邮箱 |
| Total / Average / Percentage | 合计 (jumlah: 总数) / 平均 / 百分比 |
| Region / Location | 地区 / 位置 |
| From / To (tanggal) | 从 / 至 |
