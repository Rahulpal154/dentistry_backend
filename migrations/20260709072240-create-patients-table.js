'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('patients', {
      patient_id: {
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
      gender: {
        type: Sequelize.ENUM('male', 'female', 'prefer_not_to_say'),
        allowNull: true
      },
      phone_number: {
        type: Sequelize.STRING,
        allowNull: true
      },
      dob: {
        type: Sequelize.BIGINT,
        allowNull: true
      },
      emergency_contact_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      emergency_contact_relation_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'relationship_master',
          key: 'relationship_id'
        }
      },
      emergency_contact_phone_number: {
        type: Sequelize.STRING,
        allowNull: true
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
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'staff',
          key: 'staff_id'
        }
      },
      updated_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'staff',
          key: 'staff_id'
        }
      }
    });

    // patients must have a unique phone number within a clinic, but the same
    // number can be reused across different clinics; MySQL allows multiple
    // NULLs in a unique index, so minors without a phone_number are unaffected
    await queryInterface.addIndex('patients', ['clinic_id', 'phone_number'], {
      unique: true,
      name: 'patients_clinic_id_phone_number_unique'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('patients');
  }
};
