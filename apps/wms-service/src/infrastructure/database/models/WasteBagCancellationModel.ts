import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../db.connection';

export type WasteBagCancellationReason = 'WRONG_WEIGHT' | 'WRONG_CHARACTERISTIC';

export interface WasteBagCancellationAttributes {
  id?: number;
  createdAt?: Date;
  updatedAt?: Date | null;
  wasteBagId: number;
  wasteBagQrCodeId: string;
  healthcareFacilityId: number;
  cancellationReason: WasteBagCancellationReason;
  note?: string | null;
  wasteCharacteristicIdSnapshot?: number | null;
  wasteSourceIdSnapshot?: number | null;
  weightInKgsSnapshot?: number | null;
  cancelledBy: string;
  cancelledAt?: Date;
  acknowledgedBy?: string | null;
  acknowledgedAt?: Date | null;
  isAutoAcknowledged?: boolean;
  correctedWasteBagId?: number | null;
  correctedAt?: Date | null;
}

interface WasteBagCancellationCreationAttributes
  extends Optional<WasteBagCancellationAttributes, 'id'> {}

export class WasteBagCancellationModel extends Model<
  WasteBagCancellationAttributes,
  WasteBagCancellationCreationAttributes
> {}

WasteBagCancellationModel.init(
  {
    id: {
      autoIncrement: true,
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      primaryKey: true,
    },
    createdAt: { type: DataTypes.DATE(3), allowNull: false, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE(3), allowNull: true, field: 'updated_at' },
    wasteBagId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'waste_bag_id' },
    wasteBagQrCodeId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'waste_bag_qr_code_id',
    },
    healthcareFacilityId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      field: 'healthcare_facility_id',
    },
    cancellationReason: {
      type: DataTypes.ENUM('WRONG_WEIGHT', 'WRONG_CHARACTERISTIC'),
      allowNull: false,
      field: 'cancellation_reason',
    },
    note: { type: DataTypes.STRING(500), allowNull: true, field: 'note' },
    wasteCharacteristicIdSnapshot: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
      field: 'waste_characteristic_id_snapshot',
    },
    wasteSourceIdSnapshot: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
      field: 'waste_source_id_snapshot',
    },
    weightInKgsSnapshot: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: true,
      field: 'weight_in_kgs_snapshot',
    },
    cancelledBy: { type: DataTypes.STRING(36), allowNull: false, field: 'cancelled_by' },
    cancelledAt: { type: DataTypes.DATE(3), allowNull: false, field: 'cancelled_at' },
    acknowledgedBy: { type: DataTypes.STRING(36), allowNull: true, field: 'acknowledged_by' },
    acknowledgedAt: { type: DataTypes.DATE(3), allowNull: true, field: 'acknowledged_at' },
    isAutoAcknowledged: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_auto_acknowledged',
    },
    correctedWasteBagId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
      field: 'corrected_waste_bag_id',
    },
    correctedAt: { type: DataTypes.DATE(3), allowNull: true, field: 'corrected_at' },
  },
  {
    sequelize,
    tableName: 'waste_bag_cancellation',
    // Nama atribut (bukan kolom); kolomnya sudah dipetakan lewat `field` di atas.
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    indexes: [
      { name: 'PRIMARY', unique: true, using: 'BTREE', fields: [{ name: 'id' }] },
      { name: 'uq_wbc_waste_bag_id', unique: true, fields: [{ name: 'waste_bag_id' }] },
      {
        name: 'uq_wbc_corrected_waste_bag_id',
        unique: true,
        fields: [{ name: 'corrected_waste_bag_id' }],
      },
      {
        name: 'idx_wbc_hf_reason_corrected',
        fields: [
          { name: 'healthcare_facility_id' },
          { name: 'cancellation_reason' },
          { name: 'corrected_at' },
        ],
      },
      {
        name: 'idx_wbc_hf_qr_reason',
        fields: [
          { name: 'healthcare_facility_id' },
          { name: 'waste_bag_qr_code_id' },
          { name: 'cancellation_reason' },
        ],
      },
    ],
  },
);

export default WasteBagCancellationModel;
