'use strict';

/**
 * Koreksi kantong limbah (wms-backend/docs/pembatalan-kantong-limbah-v2.md §3).
 * Tabel baru, bukan kolom di waste_bag (~490rb baris, ALTER mahal).
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query(`
            CREATE TABLE \`waste_bag_cancellation\` (
              \`id\` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
              \`created_at\` datetime(3) NOT NULL DEFAULT current_timestamp(3),
              \`updated_at\` datetime(3) DEFAULT NULL,
              \`waste_bag_id\` bigint(20) unsigned NOT NULL,
              \`waste_bag_qr_code_id\` varchar(255) NOT NULL,
              \`healthcare_facility_id\` bigint(20) unsigned NOT NULL,
              \`cancellation_reason\` enum('WRONG_WEIGHT','WRONG_CHARACTERISTIC') NOT NULL,
              \`note\` varchar(500) DEFAULT NULL,
              \`waste_characteristic_id_snapshot\` bigint(20) unsigned DEFAULT NULL,
              \`waste_source_id_snapshot\` bigint(20) unsigned DEFAULT NULL,
              \`weight_in_kgs_snapshot\` decimal(10,3) DEFAULT NULL,
              \`cancelled_by\` varchar(36) NOT NULL COMMENT 'users.user_uuid',
              \`cancelled_at\` datetime(3) NOT NULL DEFAULT current_timestamp(3),
              \`acknowledged_by\` varchar(36) DEFAULT NULL,
              \`acknowledged_at\` datetime(3) DEFAULT NULL,
              \`corrected_waste_bag_id\` bigint(20) unsigned DEFAULT NULL COMMENT 'waste_bag.id pengganti',
              \`corrected_at\` datetime(3) DEFAULT NULL,
              PRIMARY KEY (\`id\`),
              UNIQUE KEY \`uq_wbc_waste_bag_id\` (\`waste_bag_id\`),
              UNIQUE KEY \`uq_wbc_corrected_waste_bag_id\` (\`corrected_waste_bag_id\`),
              KEY \`idx_wbc_hf_reason_corrected\` (\`healthcare_facility_id\`,\`cancellation_reason\`,\`corrected_at\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
        `);
    },

    async down(queryInterface) {
        await queryInterface.dropTable('waste_bag_cancellation');
    },
};
