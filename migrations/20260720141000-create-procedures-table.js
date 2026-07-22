'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('procedures', {
      procedure_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      clinic_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'clinics',
          key: 'clinic_id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        comment: 'Foreign key to clinics table'
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: 'Procedure name'
      },
      procedure_time: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Duration in minutes — NULL means use clinic default'
      },
      created_on: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: () => Date.now(),
        comment: 'Timestamp of creation'
      },
      updated_on: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: () => Date.now(),
        comment: 'Timestamp of last update'
      }
    });

    // Add unique constraint on (clinic_id, name)
    await queryInterface.addConstraint('procedures', {
      fields: ['clinic_id', 'name'],
      type: 'unique',
      name: 'unique_clinic_procedure_name'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('procedures');
  }
};
