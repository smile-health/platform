import WasteBagRepository from '../../domain/repositories/WasteBagRepository';
import { WasteStatusUpdateService } from '../../domain/services/WasteStatusUpdateService';
import TransportHandoverDTO from '../dtos/TransportHandoverDTO';
import S3FileServiceRepository from '../../domain/services/S3FileService';
import NotificationServiceRepository from '../../domain/services/NotificationService';
import { NOTIFICATION_EVENT_TYPE } from '../../shared/types/notificationHelper';
import { perfScope } from '../../shared/utils/perf';

export default class HandoverTransportExternalWasteBagUseCase {
    constructor(
        private readonly wasteBagRepository: WasteBagRepository,
        private readonly wasteStatusUpdateService: WasteStatusUpdateService,
        private readonly fileService: S3FileServiceRepository,
        private readonly notificationService: NotificationServiceRepository,
    ) {}

    async execute(data: TransportHandoverDTO): Promise<string[] | string> {
        try {
            const perf = perfScope('handover');

            // Upload manifest dan pembacaan DB dijalankan berbarengan. Jaminan
            // lamanya tetap utuh — "kalau upload gagal, tidak ada status yang
            // berubah" — karena yang jalan paralel cuma SELECT, dan UPDATE baru
            // dijalankan setelah dua-duanya berhasil.
            //
            // Harus Promise.all, bukan promise yang disimpan lalu di-await
            // belakangan: kalau pembacaan DB gagal duluan, promise upload yang
            // ditolak jadi unhandled rejection, dan Node >= 15 mematikan proses.
            // Promise.all memasang handler ke dua cabang sejak awal.
            // Tiap cabang ditandai sendiri-sendiri supaya kelihatan mana yang
            // jadi penentu durasi — kalau ditandai setelah Promise.all, yang
            // terbaca cuma angka yang lebih lambat tanpa tahu selisihnya.
            // Karena dua cabang ini jalan bersamaan, yang dibaca angka
            // '(total ...)', bukan selisih antar mark.
            const legPerf = perfScope('handover-leg');

            const [{ document_path }, targets] = await Promise.all([
                this.fileService
                    .uploadImage(
                        {
                            originalname: data.file.originalname,
                            mimetype: data.file.mimetype,
                            buffer: data.file.buffer,
                        },
                        data.manifestDocNumber.toString(),
                        data.healthcareFacilityId.toString(),
                        'handover',
                    )
                    .then((uploaded) => {
                        legPerf.mark('upload');
                        return uploaded;
                    }),
                this.wasteBagRepository
                    .resolveHandoverTransportExternalTargets(
                        data.wasteTransportationExternalGroupId,
                        data.healthcareFacilityId,
                        data.vehicleNumber,
                    )
                    .then((resolved) => {
                        legPerf.mark('db-read');
                        return resolved;
                    }),
            ]);

            perf.mark('upload+read');

            if (typeof targets === 'string') {
                // INVALID_GROUP_IDS / NOT_FOUND / VEHICLE_NOT_FOUND
                return targets;
            }

            const dataWasteBagQRCode = await this.wasteBagRepository.applyHandoverTransportExternal(
                targets,
                data.handoverLattitude,
                data.handoverLongitude,
                data.handoverTimestamp,
                data.manifestDocNumber,
                data.updatedBy,
                data.transporterOperatorId,
                data.treatmentProviderId,
                data.treatmentOperatorId,
                data.isReadOnly,
                // Path manifest ikut di-set pada UPDATE yang sama, jadi
                // updateFilePath (UPDATE kedua atas baris yang sama) tidak
                // perlu dipanggil lagi di sini.
                document_path,
            );

            perf.mark('db-write', `bags=${targets.bagIds.length}`);

            if (typeof dataWasteBagQRCode === 'string') {
                return dataWasteBagQRCode;
            }

            if (dataWasteBagQRCode.length > 0) {
                // Satu pesan untuk seluruh bag. Sebelumnya satu pesan per bag,
                // dan karena consumer-nya jalan di proses yang sama, ratusan
                // pesan itu langsung balik jadi ratusan query di tengah request.
                // Dua publish ini tidak saling bergantung, jadi dijalankan
                // bersamaan alih-alih berurutan. Durabilitasnya tidak berubah:
                // dua-duanya tetap di-await sebelum response dikirim.
                await Promise.all([
                    this.wasteStatusUpdateService.logInfoBatch(
                        'Requested waste bag handover to transporter external successfully',
                        'WASTE_BAG_HANDOVER_TO_TRANSPORTER_EXTERNAL',
                        dataWasteBagQRCode,
                        {
                            updatedBy: data.updatedBy,
                            startTime: data.startTime,
                            endTime: data.handoverTimestamp,
                            isGroup: false,
                            user: data.user,
                            entity: data.entity,
                            // Dikirim supaya consumer audit trail tidak perlu
                            // getWasteBagById (join 4 tabel) per bag. Nilainya sama
                            // dengan yang dulu dibaca dari hasil lookup itu, jadi
                            // baris audit trail-nya tidak berubah.
                            healthcareFacilityId: data.healthcareFacilityId,
                            wasteStatus: 'TRANSPORTATION_REQUEST_CREATED',
                        },
                    ),
                    this.notificationService.sendMultiNotification(
                        data.user,
                        data.entity,
                        NOTIFICATION_EVENT_TYPE.WASTE_BAG_GROUP_TRANSPORT_HANDOVER.message({
                            group_id: data.wasteTransportationExternalGroupId,
                            vehicle_number: data.vehicleNumber
                        }),
                        NOTIFICATION_EVENT_TYPE.WASTE_BAG_GROUP_TRANSPORT_HANDOVER.title,
                        NOTIFICATION_EVENT_TYPE.WASTE_BAG_GROUP_TRANSPORT_HANDOVER.type,
                        {
                            forSuperAdmin: true,
                            forAdmin: true,
                            forOperator: true,
                        },
                    ),
                ]);

                perf.mark('mq');
            } else {
                // Tidak terjangkau: repository mengembalikan string
                // 'NO_WASTE_BAGS_UPDATED', bukan array kosong, jadi forEach di
                // sini tidak pernah jalan. Dibiarkan apa adanya agar perubahan
                // ini tetap soal performa saja.
                dataWasteBagQRCode.forEach((id) => {
                    this.wasteStatusUpdateService.logError(
                        new Error(
                            "Couldn't handover to transport external requested waste bag",
                        ),
                        'WASTE_BAG_HANDOVER_TO_TRANSPORTER_EXTERNAL_FAILED',
                        {
                            wasteBagId: id,
                            updatedBy: data.updatedBy,
                            startTime: data.startTime,
                            endTime: data.handoverTimestamp,
                            isGroup: false,
                            isFailed: true,
                        },
                    );
                });
            }

            return dataWasteBagQRCode;
        } catch (error) {
            console.error('Error transporting requested waste bags:', error);
            throw new Error(
                'Error transporting requested waste bags: ' +
                    (error instanceof Error ? error.message : error),
            );
        }
    }
}
