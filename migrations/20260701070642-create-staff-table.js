'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('staff', {
      staff_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      role_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'role_master',
          key: 'role_id'
        }
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      phone_number: {
        type: Sequelize.STRING,
        allowNull: false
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
    await queryInterface.dropTable('staff');
  }
};
