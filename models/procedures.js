'use strict';

module.exports = (sequelize, DataTypes) => {
  const Procedure = sequelize.define(
    'Procedure',
    {
      procedure_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      clinic_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: {
            msg: 'Clinic ID must be a valid integer'
          }
        },
        comment: 'Foreign key to clinics table'
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: {
            msg: 'Procedure name cannot be empty'
          },
          len: {
            args: [1, 255],
            msg: 'Procedure name must be between 1 and 255 characters'
          }
        }
      },
      procedure_time: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Duration in minutes — NULL means use clinic default'
      },
      created_on: {
        type: DataTypes.BIGINT,
        allowNull: false,
        defaultValue: () => Date.now()
      },
      updated_on: {
        type: DataTypes.BIGINT,
        allowNull: false,
        defaultValue: () => Date.now()
      }
    },
    {
      tableName: 'procedures',
      timestamps: false,
      sequelize,
      indexes: [
        {
          unique: true,
          fields: ['clinic_id', 'name'],
          name: 'unique_clinic_procedure_name'
        }
      ]
    }
  );

  Procedure.associate = (models) => {
    // A procedure belongs to a clinic
    if (models.Clinic) {
      Procedure.belongsTo(models.Clinic, {
        foreignKey: 'clinic_id',
        as: 'clinic'
      });
    }

    // A procedure can be used in many appointments
    if (models.Appointment) {
      Procedure.hasMany(models.Appointment, {
        foreignKey: 'procedure_id',
        as: 'appointments'
      });
    }
  };

  return Procedure;
};