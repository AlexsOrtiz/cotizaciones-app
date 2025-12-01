const sequelize = require('../config/database');
const GrupoEmpresa = require('./GrupoEmpresa');
const EntidadLegal = require('./EntidadLegal');
const Documento = require('./Documento');

module.exports = {
  sequelize,
  GrupoEmpresa,
  EntidadLegal,
  Documento
};
