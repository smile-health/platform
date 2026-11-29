'use strict';

/**
 * Penanda auto acknowledge. Sebelumnya auto ack ditandai acknowledged_by NULL;
 * sekarang acknowledged_by diisi operator faskes yang paling awal dibuat.
 *
 * @type {import('sequelize-cli').Migration}
 */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query(`
            ALTER TABLE \`waste_bag_cancellation\`
              ADD COLUMN \`is_auto_acknowledged\` tinyint(1) NOT NULL DEFAULT 0 AFTER \`acknowledged_at\`;
        `);

        // Data lama: auto ack = acknowledged_at terisi, acknowledged_by NULL.
        await queryInterface.sequelize.query(`
            UPDATE \`waste_bag_cancellation\`
            SET \`is_auto_acknowledged\` = 1
            WHERE \`acknowledged_at\` IS NOT NULL AND \`acknowledged_by\` IS NULL;
        `);

        // Isi acknowledged_by data lama dengan operator faskes yang paling awal dibuat.
        await queryInterface.sequelize.query(`
            UPDATE \`waste_bag_cancellation\` wbc
            SET wbc.\`acknowledged_by\` = (
              SELECT u.\`user_uuid\` FROM \`users\` u
              WHERE u.\`entity_id\` = wbc.\`healthcare_facility_id\`
                AND u.\`external_roles\` IN ('operator', 'sanitarian')
                AND u.\`is_active\` = 1
                AND u.\`deleted_at\` IS NULL
              ORDER BY u.\`created_at\` ASC, u.\`id\` ASC
              LIMIT 1
            )
            WHERE wbc.\`is_auto_acknowledged\` = 1 AND wbc.\`acknowledged_by\` IS NULL;
        `);
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query(`
            UPDATE \`waste_bag_cancellation\`
            SET \`acknowledged_by\` = NULL
            WHERE \`is_auto_acknowledged\` = 1;
        `);
        await queryInterface.removeColumn('waste_bag_cancellation', 'is_auto_acknowledged');
    },
};
