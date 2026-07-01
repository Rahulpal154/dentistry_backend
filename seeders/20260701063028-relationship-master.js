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

    await queryInterface.bulkInsert('relationship_master', [
      {
        name: 'Parent',
        created_on: Date.now()
      },
      {
        name: 'Spouse',
        created_on: Date.now()
      },
      {
        name: 'Sibling',
        created_on: Date.now()
      },
      {
        name: 'Child',
        created_on: Date.now()
      },
      {
        name: 'Friend',
        created_on: Date.now()
      },
      {
        name: 'Guardian',
        created_on: Date.now()
      },
      {
        name: 'Other',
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
    await queryInterface.bulkDelete('relationship_master', null, {});
  }
};
