'use strict';

// SMILE Health only (not in the upstream migrations project).
// Upstream WMS backend ships this as a manual SQL file
// (docs/db/2026-10-14_manual_scale_request_add_expired_status.sql):
// updateStatusManualWeighingApprovalScheduler sets status = 'EXPIRED', which
// the enum from 20250730064120-manual_scale_request_status_enums lacks, so the
// UPDATE is rejected under STRICT_TRANS_TABLES.

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn('manual_scale_request', 'status', {
            type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED', 'WAITING_FOR_APPROVAL', 'EXPIRED'),
            allowNull: false,
            defaultValue: 'PENDING',
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.sequelize.query(
            "UPDATE `manual_scale_request` SET `status` = 'REJECTED' WHERE `status` = 'EXPIRED'",
        );
        await queryInterface.changeColumn('manual_scale_request', 'status', {
            type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED', 'WAITING_FOR_APPROVAL'),
            allowNull: false,
            defaultValue: 'PENDING',
        });
    },
};
