'use strict';
const { Model } = require('sequelize');
const timestampHook = require('../utils/timestampHook');

module.exports = (sequelize, DataTypes) => {
  class AppointmentStatusMaster extends Model {
    static associate(models) {}
  }
  AppointmentStatusMaster.init({
    status_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    created_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() }
  }, {
    sequelize,
    modelName: 'appointment_status_master',
    freezeTableName: true,
    timestamps: false,
    sync: false,
    hooks: timestampHook(['created_on'])
  });
  return AppointmentStatusMaster;
};
