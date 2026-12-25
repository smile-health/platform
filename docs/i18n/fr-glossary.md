# Glosarium Prancis SMILE Health

Acuan istilah untuk web, backend, dan mobile. Kode bahasa `fr` (browser `fr-FR`), Prancis internasional. Sumber istilah:
publikasi berbahasa Prancis dari OMS, UNICEF, dan Gavi (PEV, GEV, chaîne du froid, PCV, MAPI, déchets d’activités de
soins) serta istilah logistik kesehatan (SIGL) di negara berbahasa Prancis.

## Aturan gaya

- Sapaan « vous ». Kalimat perintah: « Veuillez … » hanya di pesan dan petunjuk, tidak di tombol atau placeholder.
- Tombol dan aksi: infinitif (Enregistrer, Ajouter, Exporter). Judul halaman dan kolom: kata benda (Liste des commandes,
  Détail de la commande, Date de création). Judul aksi: Ajouter une commande / Modifier l’utilisateur.
- Kapital hanya di huruf pertama label dan nama diri, bukan Title Case seperti Inggris. Huruf besar tetap beraksen (État, À).
- Placeholder isian: Saisir … / Sélectionner …. Validasi: Veuillez saisir … / Veuillez sélectionner … / Le champ {field} est
  obligatoire. Wajib isi: Champ obligatoire.
- Pesan sukses: La commande a été créée. Pesan gagal: Impossible de créer la commande. Konfirmasi: Supprimer cette commande ?
- Tanpa tulisan inklusif (utilisateur·rice). Status memakai maskulin tunggal (Actif, Validé, Annulé), kecuali kata bendanya jelas feminin
  di kalimat yang sama.
- Tanda baca: spasi tak terputus (U+00A0) sebelum : ; ? ! % dan di dalam « … ». Koma dan titik tanpa spasi di depan. Elipsis … (satu
  karakter). Apostrof tipografis ’ di semua teks (apostrof lurus adalah karakter escape di ICU dan memutus string TypeScript).
- Tidak ada spasi tambahan di sekitar placeholder selain yang diminta tanda baca. Hindari elisi di depan placeholder: tulis
  « l’entité {name} », bukan « de {name} » kalau nilainya bisa diawali vokal.
- Jamak: bentuk `_one` dipakai untuk 0 dan 1, jadi selalu tulis {{count}}, jangan angka 1. `_many` (1 000 000) memakai bentuk jamak
  yang sama dengan `_other`: « {{count}} articles ».
- Placeholder (`{{name}}`, `{field}`), tag HTML, `\n`, dan struktur ICU (`{count, plural, one {…} other {…}}`) tidak boleh berubah.
- Tidak diterjemahkan: SMILE, WMS, BPOM, PQS, KFA, ASIK, SatuSehat, GPS, ID, SKU, NIB, NIK, IoT, nama
  provinsi/fasilitas/merek. QR code tetap « QR code ».
- Akronim program nasional ditaruh dalam kurung setelah terjemahan: Mois de la vaccination scolaire (BIAS).
- Teks Prancis 15-30% lebih panjang dari Inggris. Untuk tombol, tab, dan kolom tabel pilih kata paling pendek yang masih jelas, tanpa
  artikel (Date de péremption, bukan La date de péremption). Singkatan yang boleh: Qté, N°, Min., Max.

## Organisasi dan wilayah

| Inggris | Indonesia | Prancis |
|---|---|---|
| Entity | Entitas | Entité |
| Entity tag | Tag entitas | Étiquette d’entité |
| Health facility / Healthcare facility | Faskes | Établissement de santé |
| Community health center | Puskesmas | Centre de santé (Puskesmas) |
| Sub-community health center | Pustu | Poste de santé auxiliaire (Pustu) |
| Community health post | Posyandu | Poste de santé communautaire (Posyandu) |
| Hospital / Clinic | RS / Klinik | Hôpital / Clinique |
| Ministry of Health | Kemenkes | Ministère de la Santé |
| Provincial Health Office | Dinkes Provinsi | Direction provinciale de la santé |
| City/District Health Office | Dinkes Kab/Kota | Direction de la santé du district/de la ville |
| Port Health Office | KKP | Service de santé portuaire |
| Province | Provinsi | Province |
| Regency / District / City | Kabupaten / Kota | District / Ville (gabungan: District/Ville) |
| Sub-district | Kecamatan | Sous-district |
| Village | Desa/Kelurahan | Village |
| Vendor / Supplier / Sender | Penyedia / Pemasok | Fournisseur |
| Customer / Receiver (penerima order) | Pelanggan | Destinataire |
| Third party | Pihak ketiga | Tiers (tipe/peran: Prestataire tiers) |
| Manufacturer | Manufaktur | Fabricant |
| User / Role | Pengguna / Peran | Utilisateur / Rôle |
| Program | Program | Programme |
| Activity | Kegiatan | Activité |
| PIC / Person in charge | Penanggung jawab | Responsable |

## Logistik dan stok

| Inggris | Indonesia | Prancis |
|---|---|---|
| Material / Item | Material | Article |
| Trademark material | Material merek dagang | Article de marque |
| Product template / Product variant | Template / varian produk | Modèle de produit / Variante de produit |
| Material hierarchy / Parent / Child | Hirarki material | Hiérarchie des articles / Article parent / Article enfant |
| Companion material | Material pendamping | Article associé |
| Batch / Batch number / code | Batch / Nomor batch | Lot / Numéro de lot (kolom: N° de lot) |
| Expiry date (juga label tanggal «Expired», «ED», «Exp.») | Tgl kedaluwarsa | Date de péremption (label sempit: Péremption) |
| Expired (status) / Near expired | Kedaluwarsa / Hampir kedaluwarsa | Périmé / Proche de la péremption |
| Production date | Tanggal produksi | Date de production |
| Stock | Stok | Stock |
| Stock on hand | Stok tersedia (total) | Stock physique |
| Available stock | Stok tersedia | Stock disponible |
| Allocated stock | Stok teralokasi | Stock alloué |
| Opening / Closing / Remaining stock | Stok awal / akhir / sisa | Stock initial / Stock final / Stock restant |
| In transit | Dalam pengiriman | En transit |
| Low stock / Overstock | Stok menipis / berlebih | Stock faible / Surstock |
| Stock out / Zero stock | Stok habis | Rupture de stock / Stock nul |
| Buffer stock / Buffer | Stok penyangga | Stock tampon |
| Min / Max | Min / Maks | Min. / Max. (stok: Stock min. / Stock max.) |
| Stock taking / Stock opname / Stock count | Stok opname | Inventaire physique |
| Period of stock taking | Periode stok opname | Période d’inventaire |
| Reconciliation | Rekonsiliasi | Rapprochement |
| Discrepancy / Difference | Selisih | Écart |
| Order | Pesanan | Commande |
| Request (tipe order) | Permintaan | Demande |
| Distribution (tipe order) | Distribusi | Distribution |
| Return (tipe order) | Pengembalian | Retour |
| Central distribution | Distribusi pusat | Distribution centrale |
| Relocation | Relokasi | Redéploiement |
| Pending / Confirmed / Allocated | Tertunda / Dikonfirmasi / Dialokasikan | En attente / Confirmé / Alloué |
| Shipped / Fulfilled / Cancelled | Dikirim / Terpenuhi / Dibatalkan | Expédié / Reçu / Annulé |
| Draft / Validated / Approved / Rejected | Draf / Tervalidasi / Disetujui / Ditolak | Brouillon / Validé / Approuvé / Rejeté |
| Transaction | Transaksi | Transaction |
| Issue | Pengeluaran | Sortie |
| Receive / Receipt | Penerimaan | Réception |
| Ship / Shipment / Delivery | Pengiriman | Expédier / Expédition / Livraison |
| Allocate / Allocation | Alokasi | Allouer / Allocation |
| Add stock / Remove stock | Tambah stok / Kurangi stok | Ajout de stock / Retrait de stock |
| Transfer stock | Transfer stok | Transfert de stock |
| Consumption | Konsumsi | Consommation |
| Last mile (distribusi akhir) | Distribusi akhir | Distribution du dernier kilomètre |
| Discard (pembuangan) | Pembuangan | Mise au rebut (stok: Stock au rebut) |
| Cancellation of discard | Pembatalan pembuangan | Annulation de mise au rebut |
| Disposal / Extermination (pemusnahan) | Pemusnahan | Élimination |
| Self disposal | Pemusnahan mandiri | Auto-élimination |
| Disposal instruction | Instruksi pemusnahan | Instruction d’élimination |
| Disposal shipment | Pengiriman pemusnahan | Expédition pour élimination |
| Delivery order (DO) | Surat jalan | Bon de livraison (DO) |
| Handover report (BAST) | Berita acara serah terima | Procès-verbal de remise (BAST) |
| Minutes / Report document (berita acara) | Berita acara | Procès-verbal |
| Budget source / Budget year | Sumber anggaran / Tahun anggaran | Source de financement / Exercice budgétaire |
| Lead time | Waktu tunggu | Délai d’approvisionnement |
| Annual needs / commitment / realization | Kebutuhan / Komitmen / Realisasi tahunan | Besoins annuels / Engagement annuel / Réalisation |
| Annual planning / Microplanning | Perencanaan tahunan | Planification annuelle / Microplanification |
| Unit of distribution / consumption | Satuan distribusi / pemberian | Unité de distribution / Unité de consommation |
| Pieces per unit | Isi per kemasan | Pièces par unité |
| Dose / Vial / Ampoule | Dosis / Vial / Ampul | Dose / Flacon / Ampoule |
| Broken / Damaged / Frozen | Pecah / Rusak / Beku | Cassé / Endommagé / Congelé |
| Recommendation | Rekomendasi | Recommandation |

## Imunisasi dan rantai dingin

| Inggris | Indonesia | Prancis |
|---|---|---|
| Immunization / Vaccination | Imunisasi / Vaksinasi | Vaccination (program: PEV hanya kalau en menulis EPI) |
| Routine immunization | Rutin | Vaccination de routine (nama kegiatan: Routine) |
| Outbreak | Wabah | Flambée épidémique |
| Outbreak response immunization | ORI | Vaccination de riposte (ORI) |
| Campaign | Kampanye | Campagne |
| School immunization month | BIAS | Mois de la vaccination scolaire (BIAS) |
| Vaccine-preventable diseases | PD3I | Maladies à prévention vaccinale (MPV) |
| Adverse event following immunization | KIPI | Manifestation postvaccinale indésirable (MAPI) |
| Vaccine vial monitor (VVM) | VVM | Pastille de contrôle du vaccin (PCV) |
| Open vial / Closed vial | Vial terbuka / tertutup | Flacon entamé / Flacon non entamé |
| Diluent | Pelarut | Diluant |
| AD syringe (ADS) | ADS | Seringue autobloquante (ADS) |
| Syringe / Dropper | Alat suntik / Pipet tetes | Seringue / Compte-gouttes |
| Safety box | Safety box | Boîte de sécurité |
| Coverage / Target | Cakupan / Sasaran | Couverture / Cible |
| Target group | Kelompok sasaran | Groupe cible |
| Index of use / Wastage | Indeks pemakaian / Wastage | Indice d’utilisation / Pertes |
| Surviving infant | Bayi bertahan hidup | Nourrisson survivant |
| Under two years | Baduta | Enfants de moins de 2 ans |
| Women of reproductive age | WUS | Femmes en âge de procréer (FAP) |
| Vaccinator | Vaksinator | Vaccinateur |
| Pre-/post-exposure prophylaxis | PrEP / PEP | Prophylaxie préexposition (PrEP) / postexposition (PPE) |
| Cold chain / equipment (CCE) | Rantai dingin / CCE | Chaîne du froid / Équipement de la chaîne du froid (CCE) |
| Cold storage / capacity | Cold storage | Stockage frigorifique / Capacité de stockage frigorifique |
| Refrigerator / Freezer | Kulkas / Freezer | Réfrigérateur / Congélateur |
| Cold room / Freezer room | Cold room / Freezer room | Chambre froide / Chambre de congélation |
| Temperature monitoring / excursion | Pemantauan suhu / Ekskursi suhu | Surveillance de la température / Excursion de température |
| Temperature logger | Logger | Enregistreur de température |
| RTMD | RTMD | Dispositif de surveillance à distance de la température (RTMD) |
| Asset / Asset inventory | Aset / Inventaris aset | Équipement / Inventaire des équipements |
| Asset model / type | Model / Tipe aset | Modèle / Type d’équipement |
| Working status / Functional / Not functional | Status fungsi | État de fonctionnement / Fonctionnel / Non fonctionnel |
| Maintenance / Calibration | Pemeliharaan / Kalibrasi | Maintenance / Étalonnage |
| Warranty | Garansi | Garantie |
| Online / Offline | Online / Offline | En ligne / Hors ligne |
| Patient / Beneficiary | Pasien / Penerima manfaat | Patient / Bénéficiaire |
| Rabies / Dengue / Tuberculosis / HIV / Malaria | | Rage / Dengue / Tuberculose / VIH / Paludisme |

## Limbah medis (WMS)

| Inggris | Indonesia | Prancis |
|---|---|---|
| Waste management | Pengelolaan limbah | Gestion des déchets |
| Medical waste | Limbah medis | Déchets médicaux |
| Hazardous and toxic waste (B3) | Limbah B3 | Déchets dangereux (B3) |
| Domestic waste | Limbah domestik | Déchets ménagers |
| Waste type / group / characteristic | Jenis / Kelompok / Karakteristik | Type / Groupe / Caractéristique de déchets |
| Waste classification / specification | Klasifikasi / Spesifikasi | Classification / Spécification des déchets |
| Waste source | Sumber limbah | Source de déchets |
| Waste bag | Kantong limbah | Sac de déchets |
| Infectious / Non-infectious | Infeksius / Non infeksius | Infectieux / Non infectieux |
| Sharps / Pathological | Tajam / Patologi | Piquants et tranchants / Anatomopathologiques |
| Pharmaceutical / Chemical / Cytotoxic | Farmasi / Kimia / Sitotoksis | Pharmaceutiques / Chimiques / Cytotoxiques |
| Transporter / Transport | Pengangkut | Transporteur / Transport |
| Specialized transporter | Pengangkut khusus | Transporteur spécialisé |
| Treatment (limbah) | Pengolahan / Pengolah | Traitement / Opérateur de traitement |
| Landfill | Penimbusan / Penimbus | Enfouissement / Opérateur d’enfouissement |
| Recycler / Recycling | Pemanfaat | Recycleur / Recyclage |
| Residue | Residu | Résidus |
| Waste bank | Bank sampah | Banque de déchets |
| Incineration / Autoclave / Sterilization | Insinerasi / Autoklaf / Sterilisasi | Incinération / Autoclave / Stérilisation |
| Temporary storage / Storage | TPS / Penyimpanan | Stockage temporaire / Stockage |
| Manifest | Manifes | Bordereau de suivi (label sempit: Bordereau) |
| Logbook | Logbook | Registre |
| Partnership / Partner | Kerja sama / Mitra | Partenariat / Partenaire |
| Scale / Weighing / Manual weighing | Timbangan / Timbang / Timbang manual | Balance / Pesée / Pesée manuelle |
| Waste generation (timbulan) | Timbulan | Production de déchets |
| Handover | Serah terima | Remise |
| Driver / Vehicle / Vehicle number | Sopir / Kendaraan / Nomor kendaraan | Chauffeur / Véhicule / N° d’immatriculation |

## Umum

| Inggris | Prancis |
|---|---|
| Dashboard | Tableau de bord |
| Settings / Global settings | Paramètres / Paramètres généraux |
| Save / Cancel / Back / Next / Submit / Close | Enregistrer / Annuler / Retour / Suivant / Envoyer / Fermer |
| Add / Create / Edit / Delete / Remove | Ajouter / Créer / Modifier / Supprimer / Retirer |
| Search / Filter / Reset / Apply | Rechercher / Filtrer (judul: Filtres) / Réinitialiser / Appliquer |
| Export / Import / Download / Upload | Exporter / Importer / Télécharger / Téléverser |
| List / Detail / View detail | Liste / Détails / Voir les détails |
| Active / Inactive | Actif / Inactif |
| Activate / Deactivate | Activer / Désactiver |
| Created by / Created at / Updated by / Updated at | Créé par / Créé le / Mis à jour par / Mis à jour le |
| Yes / No | Oui / Non |
| All | Tous (feminin: Toutes; tanpa kata benda: Tout) |
| No data | Aucune donnée |
| Log in / Log out / Password / Username | Se connecter / Se déconnecter / Mot de passe / Nom d’utilisateur |
| Notification | Notification |
| Quantity / Qty | Quantité / Qté |
| Reason / Comment / Note | Motif / Commentaire / Remarque |
| Status / Type / Name / Description | Statut / Type / Nom / Description |
| Address / Phone number / Email | Adresse / Numéro de téléphone / E-mail |
| Total / Average / Percentage | Total / Moyenne / Pourcentage |
| Region / Location | Région / Emplacement |
| From / To (tanggal) | Du / Au |
| Period / Daily / Weekly / Monthly / Yearly | Période / Quotidien / Hebdomadaire / Mensuel / Annuel |
| Male / Female | Homme / Femme |
