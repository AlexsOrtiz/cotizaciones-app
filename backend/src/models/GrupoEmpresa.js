const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GrupoEmpresa = sequelize.define('GrupoEmpresa', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  consecutivo_actual: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'grupos_empresa',
  timestamps: true
});

module.exports = GrupoEmpresa;
