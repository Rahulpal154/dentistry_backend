'use strict';
const { Model } = require('sequelize');
const timestampHook = require('../utils/timestampHook');

module.exports = (sequelize, DataTypes) => {
  class Clinics extends Model {
    static associate(models) {}
  }
  Clinics.init({
    clinic_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    map_url: { type: DataTypes.STRING, allowNull: true },
    default_appointment_duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
    created_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() },
    updated_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() }
  }, {
    sequelize,
    modelName: 'clinics',
    freezeTableName: true,
    timestamps: false,
    sync: false,
    hooks: timestampHook(['created_on', 'updated_on'])
  });
  return Clinics;
};
