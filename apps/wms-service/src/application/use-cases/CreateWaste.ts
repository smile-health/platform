import { Op, type Transaction } from 'sequelize';
import WasteBag from '../../domain/entities/WasteBag';
import WasteBagRepository from '../../domain/repositories/WasteBagRepository';
import { WasteStatusUpdateService } from '../../domain/services/WasteStatusUpdateService';
import CreateWasteDTO from '../dtos/CreateWasteDTO';
import WasteClassificationRepository from '../../domain/repositories/WasteClassificationRepository';
import WasteBagModel from '../../infrastructure/database/models/WasteBagModel';
import { getEntityDetail } from '../../infrastructure/external-apis/thirdPartyClient';
import WasteBagCancellationRepository from '../../domain/repositories/WasteBagCancellationRepository';
import { isSameWeightKg } from '../../shared/utils/weight';
import WasteClassification from '../../domain/entities/WasteClassification';
import WasteBagQrCodeRepository from '../../domain/repositories/WasteBagQrCodeRepository';
import { isOperator } from '../../shared/utils/role';
import { checkQrCodeLabelOwner } from './waste-bag-qr-code/checkQrCodeLabelOwner';

export default class CreateWasteUseCase {
    constructor(
        private readonly wasteBagRepository: WasteBagRepository,
        private readonly wasteStatusUpdateService: WasteStatusUpdateService,
        private readonly wasteClassification: WasteClassificationRepository,
        private readonly wasteBagCancellationRepository: WasteBagCancellationRepository,
        private readonly wasteBagQrCodeRepository: WasteBagQrCodeRepository,
    ) {}

    /**
     * POST /mobile/enter-weight. Hanya Operator / Sanitarian, dan label QR wajib milik faskes
     * user, supaya faskes lain tidak bisa mengambil alih QR (mis. yang menunggu timbang ulang)
     * (PIC1060-16827). Dicek sebelum validasi lain dan sebelum kantong dibuat.
     */
    async execute(
        token: string,
        data: CreateWasteDTO,
        isRadioActive: boolean,
        role: string,
    ): Promise<WasteBag | string> {
        if (!isOperator(role)) return 'FORBIDDEN_ROLE';

        const notOwned = await checkQrCodeLabelOwner(
            this.wasteBagQrCodeRepository,
            data.wasteBagQrCodeId,
            Number(data.healthcareFacilityId),
        );
        if (notOwned) return notOwned;

        const outcome = await this.executeWithOutcome(token, data, isRadioActive);
        return typeof outcome === 'string' ? outcome : outcome.wasteBag;
    }

    /**
     * Same as execute, but also says whether a bag was inserted. A radioactive
     * re-scan of an existing QR code updates that bag instead (created: false).
     * With a transaction, the bag is inserted inside it and the audit log is
     * published only after it commits.
     * `wasteClassification` is the classification of `data.wasteClassificationId` when the
     * caller already fetched it (re-input), so it is not queried twice.
     */
    async executeWithOutcome(
        token: string,
        data: CreateWasteDTO,
        isRadioActive: boolean,
        transaction?: Transaction,
        wasteClassification?: WasteClassification,
    ): Promise<{ wasteBag: WasteBag; created: boolean } | string> {
        try {
            const {
                createdBy,
                healthcareFacilityId,
                scaleMethod,
                wasteClassificationId,
                sourceTreatmentGroupId,
                weightInKgs,
                wasteSourceId,
                wasteBagQrCodeId,
                binNumber,
                iotMethod,
                wasteGroupIds,
                isTreated,
                bastNo,
                materialIds,
                assetId,
                user,
                entity
            } = data;

            const getWasteClassification =
                wasteClassification ??
                (await this.wasteClassification.getWasteClassificationById(wasteClassificationId));

            if (!getWasteClassification) {
                return `WASTE_CLASSIFICATION_NOT_FOUND`;
            }

            let wasteBagPayload: WasteBag;

            const checkData = await WasteBagModel.findOne({
                where: {
                    wasteBagQrCodeId: wasteBagQrCodeId
                }
            })

            // QR kantong yang sudah di-soft delete (mis. batal salah karakteristik) tidak boleh dipakai lagi.
            const deletedWasteBag = await WasteBagModel.findOne({
                where: { wasteBagQrCodeId, deletedAt: { [Op.ne]: null } },
                attributes: ['id'],
                paranoid: false,
                transaction,
            })
            if (deletedWasteBag) {
                return 'QR_CODE_CANCELLED';
            }

            const wasteGroupIdFormat = wasteGroupIds?.replace(/\s+/g, "");

            const startDate = new Date();
            const decayDay = Number(getWasteClassification.minimunDecayDay) + 1
            const scheduledStorageEndDatetime = isRadioActive
                ? new Date(
                      startDate.getTime() +
                          decayDay * 24 * 60 * 60 * 1000,
                  )
                : new Date(
                      startDate.getTime() +
                          Number(getWasteClassification.tempStorageMaxHours) * 60 * 60 * 1000,
                  );

            // check data wastebag exist or not if isRadioActive true
            if (isRadioActive && checkData) {
                checkData.set({
                    updatedAt: new Date(),
                    scaleMethod,
                    weightInKgs: Number(parseFloat(weightInKgs?.toString() ?? "").toFixed(3)),
                    binNumber,
                    iotMethod,
                    wasteGroupIds: wasteGroupIdFormat,
                    bastNo,
                    materialIds,
                    assetId,
                });

                await checkData.save();

                return { wasteBag: checkData.get({plain: true}) as WasteBag, created: false };
            }

            // QR sudah dipakai kantong aktif (mis. koreksi salah berat yang sudah disimpan):
            // tolak di sini, jangan biarkan insert gagal di unique constraint (PIC1060-16828).
            if (checkData) {
                return 'ALREADY_REGISTERED';
            }

            // Input ulang kantong batal salah berat (QR yang dibebaskan): berat baru
            // tidak boleh sama dengan berat yang dibatalkan.
            if (healthcareFacilityId && wasteBagQrCodeId) {
                const previousWeight =
                    await this.wasteBagCancellationRepository.findLatestWrongWeightSnapshotKg(
                        Number(healthcareFacilityId),
                        wasteBagQrCodeId,
                    );
                if (previousWeight !== null && isSameWeightKg(weightInKgs, previousWeight)) {
                    return 'WASTE_WEIGHT_UNCHANGED';
                }
            }

            wasteBagPayload = new WasteBag({
                healthcareFacilityId,
                createdAt: new Date(),
                createdBy,
                wasteSourceId,
                wasteClassificationId,
                sourceTreatmentGroupId,
                scheduledStorageEndDatetime,
                scaleMethod,
                weightInKgs,
                wasteStatus: 'IN_TEMPORARY_STORAGE',
                wasteBagQrCodeId,
                ownedBy: 'HEALTHCARE_FACILITY',
                isTreated: isTreated ?? false,
                isDisposed: false,
                binNumber,
                iotMethod,
                wasteGroupIds: wasteGroupIdFormat,
                bastNo,
                materialIds,
                assetId,
            });

            const createdWasteBag = await this.wasteBagRepository.createWasteBag(
                wasteBagPayload,
                token,
                isRadioActive,
                transaction,
            );

            if (typeof createdWasteBag === 'string') {
                return createdWasteBag;
            }

            // this.wasteStatusUpdateService.logInfo(
            //     'Waste bag created successfully',
            //     'WASTE_BAG_CREATED',
            //     {
            //         wasteBagId: createdWasteBag.wasteBagQrCodeId,
            //         ...createdWasteBag,
            //     },
            // );

            const logStored = () =>
                this.wasteStatusUpdateService.logInfo(
                    'Waste bag created successfully',
                    'WASTE_BAG_TEMPORARY_STORED',
                    {
                        wasteBagId: createdWasteBag.wasteBagQrCodeId ?? wasteBagQrCodeId,
                        updatedBy: new Date(),
                        startTime: new Date(),
                        endTime: new Date(),
                        ...(!wasteGroupIds && { isGroup: true }),
                        user: user,
                        entity: entity,
                    },
                );
            if (transaction) transaction.afterCommit(logStored);
            else logStored();
            return { wasteBag: createdWasteBag, created: true };
        } catch (error) {
            console.error('Error creating waste bag:', error);
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
