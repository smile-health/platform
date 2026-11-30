'use strict';

/**
 * Index untuk cek pemilik label QR lewat qr_code saja (BA-984):
 *   SELECT healthcare_facility_id FROM waste_bag_qr_code WHERE qr_code = ?   (getQrCodeOwnerFacilityId)
 *   SELECT COUNT(*) FROM waste_bag_qr_code WHERE qr_code = ? AND healthcare_facility_id != ?
 * Dipanggil POST /mobile/enter-weight dan /enter-weight/re-input (checkQrCodeLabelOwner) serta
 * scan QR faskes lain. Index idx_waste_bag_qr_code_hf_qr (healthcare_facility_id, qr_code) dari
 * BA-979 tidak bisa dipakai di sini karena kolom pertamanya healthcare_facility_id, jadi query ini
 * masih memindai seluruh tabel (~2 juta baris di prod onprem).
 *
 * Non-unique: QR yang sama bisa ada di faskes lain (lihat isQrCodeOfOtherFacility).
 * Online DDL (INPLACE, LOCK=NONE) dengan lock_wait_timeout dibatasi, sama seperti BA-979.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag_qr_code\`
              ADD INDEX \`idx_waste_bag_qr_code_qr\` (\`qr_code\`),
              ALGORITHM = INPLACE, LOCK = NONE;
        `);
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag_qr_code\`
              DROP INDEX \`idx_waste_bag_qr_code_qr\`,
              ALGORITHM = INPLACE, LOCK = NONE;
        `);
    },
};
