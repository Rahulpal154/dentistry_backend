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

    await queryInterface.bulkInsert('staff',[
      {
        first_name: 'Gajendra',
        last_name: 'Singh',
        phone_number: '+91952525252',
        role_id:1,
        created_on: Date.now(),
        updated_on: Date.now()
      }
    ])

    await queryInterface.bulkInsert('clinics',[
      {
        name: 'Clinic 1',
        map_url: 'https://maps.app.goo.gl/9xdkTE9nFWM599898',
        default_appointment_duration: 30,
        created_on: Date.now(),
        updated_on: Date.now()
      }
    ])

    await queryInterface.bulkInsert("staff_clinic_map",[
      {
        staff_id: 1,
        clinic_id: 1,
        assigned_on: Date.now(),
        removed_on: null
      }
    ])

    await queryInterface.bulkInsert("staff_credentials",[
      {
        staff_id: 1,
        created_on: Date.now(),
        updated_on: Date.now()
      }
    ])
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
};
