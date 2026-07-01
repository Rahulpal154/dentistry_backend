'use strict';
const { Model } = require('sequelize');
const timestampHook = require('../utils/timestampHook');

module.exports = (sequelize, DataTypes) => {
  class RoleMaster extends Model {
    static associate(models) {}
  }
  RoleMaster.init({
    role_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    created_on: { type: DataTypes.BIGINT, allowNull: false, defaultValue: () => Date.now() }
  }, {
    sequelize,
    modelName: 'role_master',
    freezeTableName: true,
    timestamps: false,
    sync: false,
    hooks: timestampHook(['created_on'])
  });
  return RoleMaster;
};
