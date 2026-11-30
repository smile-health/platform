'use strict';

// SMILE Health only (not in the upstream migrations project).
// Upstream WMS backend ships this index as a manual SQL file
// (docs/db/2026-11-12_waste_bag_cancellation_qr_index.sql).
// Serves the latest-cancellation-per-(faskes, QR, reason) lookup in /waste-bag-cancellation and re-input.
// Skipped when the index already exists (applied by hand earlier).

const TABLE = 'waste_bag_cancellation';
const INDEX = 'idx_wbc_hf_qr_reason';

async function indexExists(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
        'SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = :table AND index_name = :index LIMIT 1',
        { replacements: { table: TABLE, index: INDEX } },
    );
    return rows.length > 0;
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface) {
        if (await indexExists(queryInterface)) return;
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(
            `ALTER TABLE \`${TABLE}\` ADD INDEX \`${INDEX}\` (\`healthcare_facility_id\`, \`waste_bag_qr_code_id\`, \`cancellation_reason\`), ALGORITHM = INPLACE, LOCK = NONE`,
        );
    },

    async down(queryInterface) {
        if (!(await indexExists(queryInterface))) return;
        await queryInterface.sequelize.query('SET SESSION lock_wait_timeout = 10');
        await queryInterface.sequelize.query(
            `ALTER TABLE \`${TABLE}\` DROP INDEX \`${INDEX}\`, ALGORITHM = INPLACE, LOCK = NONE`,
        );
    },
};
