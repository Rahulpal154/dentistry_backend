'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
    */

    await queryInterface.bulkInsert('appointment_status_master', [
      {
        name: 'Upcoming',
        created_on: Date.now()
      },
      {
        name: 'Started',
        created_on: Date.now()
      },
      {
        name: 'Completed',
        created_on: Date.now()
      },
      {
        name: 'Cancelled',
        created_on: Date.now()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
    await queryInterface.bulkDelete('appointment_status_master', null, {});
  }
};
