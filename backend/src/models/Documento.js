const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const GrupoEmpresa = require('./GrupoEmpresa');
const EntidadLegal = require('./EntidadLegal');

const Documento = sequelize.define('Documento', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  numero_consecutivo: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  tipo: {
    type: DataTypes.ENUM('cotizacion', 'cuenta_cobro'),
    allowNull: false
  },
  grupo_empresa_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: GrupoEmpresa,
      key: 'id'
    }
  },
  entidad_legal_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: EntidadLegal,
      key: 'id'
    }
  },
  valor: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  concepto: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  orden_compra: {
    type: DataTypes.STRING,
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  beneficiario_nombre: {
    type: DataTypes.STRING,
    defaultValue: 'RUBER ORTIZ'
  },
  beneficiario_cedula: {
    type: DataTypes.STRING,
    defaultValue: '94505746'
  },
  enviado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  fecha_envio: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  pagado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  fecha_pago: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  comentarios_pago: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'documentos',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['numero_consecutivo', 'tipo', 'grupo_empresa_id']
    }
  ]
});

Documento.belongsTo(GrupoEmpresa, { foreignKey: 'grupo_empresa_id', as: 'grupo' });
Documento.belongsTo(EntidadLegal, { foreignKey: 'entidad_legal_id', as: 'entidad' });

module.exports = Documento;
