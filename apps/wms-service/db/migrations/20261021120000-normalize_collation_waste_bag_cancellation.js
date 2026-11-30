'use strict';

// SMILE Health only (not in the upstream migrations project).
// 20261012000000-create_table_waste_bag_cancellation creates the table with
// utf8mb4_general_ci, but 20260730120000-normalize_collation_utf8mb4_0900_ai_ci
// already moved every other table to utf8mb4_0900_ai_ci. Joining
// waste_bag_cancellation.waste_bag_qr_code_id against waste_bag_qr_code would
// then fail with "Illegal mix of collations", so bring this table in line too.

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query(
            'ALTER TABLE `waste_bag_cancellation` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci',
        );
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query(
            'ALTER TABLE `waste_bag_cancellation` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci',
        );
    },
};
