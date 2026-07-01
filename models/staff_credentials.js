'use strict';
const { Model } = require('sequelize');
const timestampHook = require('../utils/timestampHook');

module.exports = (sequelize, DataTypes) => {
  class StaffCredentials extends Model {
    static associate(models) {}
  }
  StaffCredentials.init({
    auth_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    staff_id: { type: DataTypes.INTEGER, allowNull: false },
    firebase_uid: { type: DataTypes.STRING, allowNull: true, unique: true },
    is_verified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    created_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() },
    updated_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() }
  }, {
    sequelize,
    modelName: 'staff_credentials',
    freezeTableName: true,
    timestamps: false,
    sync: false,
    hooks: timestampHook(['created_on', 'updated_on'])
  });
  return StaffCredentials;
};
