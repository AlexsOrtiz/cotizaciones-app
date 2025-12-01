const { GrupoEmpresa, EntidadLegal } = require('../models');

const obtenerGrupos = async (req, res) => {
  try {
    const grupos = await GrupoEmpresa.findAll({
      include: [{
        model: EntidadLegal,
        as: 'entidades',
        attributes: ['id', 'nombre', 'nit']
      }],
      order: [['nombre', 'ASC']]
    });
    res.json(grupos);
  } catch (error) {
    console.error('Error al obtener grupos:', error);
    res.status(500).json({ error: 'Error al obtener grupos de empresas' });
  }
};

const obtenerEntidades = async (req, res) => {
  try {
    const entidades = await EntidadLegal.findAll({
      include: [{
        model: GrupoEmpresa,
        as: 'grupo',
        attributes: ['id', 'nombre', 'consecutivo_actual']
      }],
      order: [['nombre', 'ASC']]
    });
    res.json(entidades);
  } catch (error) {
    console.error('Error al obtener entidades:', error);
    res.status(500).json({ error: 'Error al obtener entidades legales' });
  }
};

const obtenerSiguienteConsecutivo = async (req, res) => {
  try {
    const { grupoId } = req.params;
    const grupo = await GrupoEmpresa.findByPk(grupoId);
    if (!grupo) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }
    res.json({ siguiente: grupo.consecutivo_actual + 1 });
  } catch (error) {
    console.error('Error al obtener consecutivo:', error);
    res.status(500).json({ error: 'Error al obtener siguiente consecutivo' });
  }
};

module.exports = {
  obtenerGrupos,
  obtenerEntidades,
  obtenerSiguienteConsecutivo
};
