'use strict';
const { Model } = require('sequelize');
const timestampHook = require('../utils/timestampHook');

module.exports = (sequelize, DataTypes) => {
  class Patients extends Model {
    static associate(models) {}
  }
  Patients.init({
    patient_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    clinic_id: { type: DataTypes.INTEGER, allowNull: false },
    first_name: { type: DataTypes.STRING, allowNull: false },
    last_name: { type: DataTypes.STRING, allowNull: true },
    gender: { type: DataTypes.ENUM('male', 'female', 'prefer_not_to_say'), allowNull: true },
    phone_number: { type: DataTypes.STRING, allowNull: true },
    dob: { type: DataTypes.BIGINT, allowNull: true },
    emergency_contact_name: { type: DataTypes.STRING, allowNull: true },
    emergency_contact_relation_id: { type: DataTypes.INTEGER, allowNull: true },
    emergency_contact_phone_number: { type: DataTypes.STRING, allowNull: true },
    created_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() },
    updated_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() },
    created_by: { type: DataTypes.INTEGER, allowNull: false },
    updated_by: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    sequelize,
    modelName: 'patients',
    freezeTableName: true,
    timestamps: false,
    sync: false,
    hooks: timestampHook(['created_on', 'updated_on']),
    indexes: [
      { unique: true, fields: ['clinic_id', 'phone_number'], name: 'patients_clinic_id_phone_number_unique' }
    ]
  });
  return Patients;
};
