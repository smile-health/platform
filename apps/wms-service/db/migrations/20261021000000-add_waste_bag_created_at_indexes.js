'use strict';

/**
 * Index untuk filter tanggal & urutan created_at pada waste_bag
 * (GET /api/v1/waste/transactions dan /waste-tracking-all/export).
 * Tanpa ini query full scan + filesort dan berujung timeout 524.
 *
 * Satu ALTER supaya tabel hanya diproses sekali.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag\`
              ADD INDEX \`idx_waste_bag_created_at\` (\`created_at\`),
              ADD INDEX \`idx_waste_bag_healthcare_facility_id\` (\`healthcare_facility_id\`, \`created_at\`);
        `);
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag\`
              DROP INDEX \`idx_waste_bag_healthcare_facility_id\`,
              DROP INDEX \`idx_waste_bag_created_at\`;
        `);
    },
};
