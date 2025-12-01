const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const GrupoEmpresa = require('./GrupoEmpresa');

const EntidadLegal = sequelize.define('EntidadLegal', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  nit: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  grupo_empresa_id: {
    type: DataTypes.INTEGER,
    references: {
      model: GrupoEmpresa,
      key: 'id'
    }
  }
}, {
  tableName: 'entidades_legales',
  timestamps: true
});

EntidadLegal.belongsTo(GrupoEmpresa, { foreignKey: 'grupo_empresa_id', as: 'grupo' });
GrupoEmpresa.hasMany(EntidadLegal, { foreignKey: 'grupo_empresa_id', as: 'entidades' });

module.exports = EntidadLegal;
