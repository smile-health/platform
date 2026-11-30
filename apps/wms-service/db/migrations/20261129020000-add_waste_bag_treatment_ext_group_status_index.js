'use strict';

/**
 * Index untuk filter status bag di list grup pengolahan eksternal:
 *   GET /api/v1/waste-treatment-external-group?wasteStatus=...&excludeWasteStatus=...
 * Filter dijalankan per grup lewat EXISTS / NOT EXISTS ke waste_bag:
 *   ... WHERE waste_treatment_external_group_id = ? AND waste_status IN (...)
 * Index lama waste_bag_waste_treatment_external_group_id hanya berisi kolom grup, jadi
 * waste_status tetap harus dibaca dari baris tabel. Dengan index gabungan ini pengecekan
 * cukup dari index saja.
 *
 * Online DDL (INPLACE, LOCK=NONE) dengan lock_wait_timeout dibatasi, sama seperti BA-979.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag\`
              ADD INDEX \`idx_waste_bag_treatment_ext_group_status\` (\`waste_treatment_external_group_id\`, \`waste_status\`),
              ALGORITHM = INPLACE, LOCK = NONE;
        `);
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag\`
              DROP INDEX \`idx_waste_bag_treatment_ext_group_status\`,
              ALGORITHM = INPLACE, LOCK = NONE;
        `);
    },
};
