'use strict';

/**
 * Index untuk lookup label saat scan (GET /api/v1/mobile/scan-qr-code/:id):
 *   SELECT ... FROM waste_bag_qr_code WHERE qr_code = ? AND healthcare_facility_id = ?
 * Tanpa index ini query memindai seluruh tabel (~2 juta baris di prod onprem, ~700 ms per scan)
 * dan menumpuk di MySQL master saat loadtest (BA-979).
 *
 * Online DDL (INPLACE, LOCK=NONE): tabel tetap bisa dibaca dan ditulis selama index dibangun.
 * lock_wait_timeout dibatasi supaya ALTER tidak mengantre lama di belakang query panjang dan
 * ikut menahan query lain saat menunggu metadata lock.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag_qr_code\`
              ADD INDEX \`idx_waste_bag_qr_code_hf_qr\` (\`healthcare_facility_id\`, \`qr_code\`),
              ALGORITHM = INPLACE, LOCK = NONE;
        `);
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag_qr_code\`
              DROP INDEX \`idx_waste_bag_qr_code_hf_qr\`,
              ALGORITHM = INPLACE, LOCK = NONE;
        `);
    },
};
