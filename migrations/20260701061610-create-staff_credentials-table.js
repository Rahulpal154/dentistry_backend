'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('staff_credentials', {
      auth_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      staff_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      firebase_uid: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      created_on: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: Sequelize.literal('(UNIX_TIMESTAMP() * 1000)')
      },
      updated_on: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: Sequelize.literal('(UNIX_TIMESTAMP() * 1000)')
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('staff_credentials');
  }
};
