'use strict';
const { Model } = require('sequelize');
const timestampHook = require('../utils/timestampHook');

module.exports = (sequelize, DataTypes) => {
  class StaffClinicMap extends Model {
    static associate(models) {}
  }
  StaffClinicMap.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    staff_id: { type: DataTypes.INTEGER, allowNull: false },
    clinic_id: { type: DataTypes.INTEGER, allowNull: false },
    assigned_on: { type: DataTypes.BIGINT, allowNull: false },
    removed_on: { type: DataTypes.BIGINT, allowNull: true }
  }, {
    sequelize,
    modelName: 'staff_clinic_map',
    freezeTableName: true,
    timestamps: false,
    sync: false,
    hooks: timestampHook(['assigned_on'])
  });
  return StaffClinicMap;
};
