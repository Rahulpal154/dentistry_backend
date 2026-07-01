'use strict';
const { Model } = require('sequelize');
const timestampHook = require('../utils/timestampHook');

module.exports = (sequelize, DataTypes) => {
  class Staff extends Model {
    static associate(models) {}
  }
  Staff.init({
    staff_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    role_id: { type: DataTypes.INTEGER, allowNull: false },
    first_name: { type: DataTypes.STRING, allowNull: false },
    last_name: { type: DataTypes.STRING, allowNull: true },
    phone_number: { type: DataTypes.STRING, allowNull: false },
    created_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() },
    updated_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() }
  }, {
    sequelize,
    modelName: 'staff',
    freezeTableName: true,
    timestamps: false,
    sync: false,
    hooks: timestampHook(['created_on', 'updated_on'])
  });
  return Staff;
};
