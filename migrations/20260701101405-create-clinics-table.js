'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('clinics', {
      clinic_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      map_url: {
        type: Sequelize.STRING,
        allowNull: true
      },
      default_appointment_duration: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 30
      },
      created_on: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: () => Date.now()
      },
      updated_on: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: () => Date.now()
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('clinics');
  }
};
