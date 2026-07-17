'use strict';

module.exports = (sequelize, DataTypes) => {
  const Clinic = sequelize.define(
    'Clinic',
    {
      clinic_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: {
            msg: 'Clinic name cannot be empty'
          },
          len: {
            args: [1, 255],
            msg: 'Clinic name must be between 1 and 255 characters'
          }
        }
      },
      map_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isUrl: {
            msg: 'Map URL must be a valid URL'
          }
        }
      },
      default_appointment_duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 30,
        comment: 'Default appointment duration in minutes',
        validate: {
          min: {
            args: [1],
            msg: 'Default appointment duration must be at least 1 minute'
          }
        }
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
      tableName: 'clinics',
      timestamps: false,
      sequelize
    }
  );

  Clinic.associate = (models) => {
    // A clinic has many appointments
    if (models.Appointment) {
      Clinic.hasMany(models.Appointment, {
        foreignKey: 'clinic_id',
        as: 'appointments'
      });
    }

    // A clinic has many staff-clinic mappings
    if (models.StaffClinicMap) {
      Clinic.hasMany(models.StaffClinicMap, {
        foreignKey: 'clinic_id',
        as: 'staffMappings'
      });
    }

    // A clinic has many staff members through staff_clinic_map (optional)
    if (models.Staff && models.StaffClinicMap) {
      Clinic.belongsToMany(models.Staff, {
        through: models.StaffClinicMap,
        foreignKey: 'clinic_id',
        otherKey: 'staff_id',
        as: 'staff'
      });
    }
  };

  return Clinic;
};