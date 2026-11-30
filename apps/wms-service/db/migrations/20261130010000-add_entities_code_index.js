'use strict';

// SMILE Health only (not in the upstream migrations project).
// Upstream WMS backend ships this index as a manual SQL file
// (docs/db/2026-10-21_entities_add_code_index.sql).
// GET /api/v1/simrs/daily-transactions/:fasyankesCode looks the facility up by entities.code.
// Skipped when the index already exists (applied by hand earlier).

const TABLE = 'entities';
const INDEX = 'idx_entities_code';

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
            `ALTER TABLE \`${TABLE}\` ADD INDEX \`${INDEX}\` (\`code\`), ALGORITHM = INPLACE, LOCK = NONE`,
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
