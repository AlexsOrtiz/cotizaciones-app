const { Documento, GrupoEmpresa, EntidadLegal, sequelize } = require('../models');
const { numeroALetras, formatearNumero } = require('../utils/numeroALetras');
const { Op } = require('sequelize');

const crearDocumento = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const {
      tipo,
      entidad_legal_id,
      valor,
      concepto,
      orden_compra,
      fecha,
      numero_consecutivo_existente
    } = req.body;

    const entidad = await EntidadLegal.findByPk(entidad_legal_id, {
      include: [{ model: GrupoEmpresa, as: 'grupo' }]
    });

    if (!entidad) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Entidad legal no encontrada' });
    }

    const grupoId = entidad.grupo_empresa_id;
    let numeroConsecutivo;

    if (numero_consecutivo_existente) {
      // Verificar si existe el consecutivo para este grupo
      const docExistente = await Documento.findOne({
        where: {
          numero_consecutivo: numero_consecutivo_existente,
          grupo_empresa_id: grupoId
        }
      });

      if (!docExistente && tipo === 'cuenta_cobro') {
        await transaction.rollback();
        return res.status(400).json({
          error: 'No existe una cotización con ese número para crear cuenta de cobro'
        });
      }

      numeroConsecutivo = numero_consecutivo_existente;
    } else {
      // Obtener nuevo consecutivo
      const grupo = await GrupoEmpresa.findByPk(grupoId, { transaction, lock: true });
      numeroConsecutivo = grupo.consecutivo_actual + 1;
      await grupo.update({ consecutivo_actual: numeroConsecutivo }, { transaction });
    }

    // Verificar si ya existe un documento de este tipo con este consecutivo
    const documentoExistente = await Documento.findOne({
      where: {
        numero_consecutivo: numeroConsecutivo,
        tipo: tipo,
        grupo_empresa_id: grupoId
      }
    });

    if (documentoExistente) {
      await transaction.rollback();
      return res.status(400).json({
        error: `Ya existe una ${tipo === 'cotizacion' ? 'cotización' : 'cuenta de cobro'} con el número ${numeroConsecutivo.toString().padStart(4, '0')} para este grupo`
      });
    }

    const documento = await Documento.create({
      numero_consecutivo: numeroConsecutivo,
      tipo,
      grupo_empresa_id: grupoId,
      entidad_legal_id,
      valor,
      concepto: concepto.toUpperCase(),
      orden_compra: orden_compra || null,
      fecha: fecha || new Date()
    }, { transaction });

    await transaction.commit();

    const documentoCompleto = await Documento.findByPk(documento.id, {
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ]
    });

    res.status(201).json({
      ...documentoCompleto.toJSON(),
      valor_formateado: formatearNumero(valor),
      valor_letras: numeroALetras(valor),
      numero_formateado: numeroConsecutivo.toString().padStart(4, '0')
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Error al crear documento:', error);
    res.status(500).json({ error: 'Error al crear documento' });
  }
};

const obtenerDocumento = async (req, res) => {
  try {
    const { id } = req.params;
    const documento = await Documento.findByPk(id, {
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ]
    });

    if (!documento) {
      return res.status(404).json({ error: 'Documento no encontrado' });
    }

    res.json({
      ...documento.toJSON(),
      valor_formateado: formatearNumero(documento.valor),
      valor_letras: numeroALetras(parseFloat(documento.valor)),
      numero_formateado: documento.numero_consecutivo.toString().padStart(4, '0')
    });
  } catch (error) {
    console.error('Error al obtener documento:', error);
    res.status(500).json({ error: 'Error al obtener documento' });
  }
};

const buscarPorConsecutivo = async (req, res) => {
  try {
    const { numero, grupoId } = req.query;

    const whereClause = {
      numero_consecutivo: parseInt(numero)
    };

    if (grupoId) {
      whereClause.grupo_empresa_id = grupoId;
    }

    const documentos = await Documento.findAll({
      where: whereClause,
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ],
      order: [['tipo', 'ASC'], ['createdAt', 'DESC']]
    });

    const resultado = documentos.map(doc => ({
      ...doc.toJSON(),
      valor_formateado: formatearNumero(doc.valor),
      valor_letras: numeroALetras(parseFloat(doc.valor)),
      numero_formateado: doc.numero_consecutivo.toString().padStart(4, '0')
    }));

    res.json(resultado);
  } catch (error) {
    console.error('Error al buscar documentos:', error);
    res.status(500).json({ error: 'Error al buscar documentos' });
  }
};

const actualizarDocumento = async (req, res) => {
  try {
    const { id } = req.params;
    const { valor, concepto, orden_compra, fecha, entidad_legal_id } = req.body;

    const documento = await Documento.findByPk(id);
    if (!documento) {
      return res.status(404).json({ error: 'Documento no encontrado' });
    }

    await documento.update({
      valor: valor !== undefined ? valor : documento.valor,
      concepto: concepto ? concepto.toUpperCase() : documento.concepto,
      orden_compra: orden_compra !== undefined ? orden_compra : documento.orden_compra,
      fecha: fecha || documento.fecha,
      entidad_legal_id: entidad_legal_id || documento.entidad_legal_id
    });

    const documentoActualizado = await Documento.findByPk(id, {
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ]
    });

    res.json({
      ...documentoActualizado.toJSON(),
      valor_formateado: formatearNumero(documentoActualizado.valor),
      valor_letras: numeroALetras(parseFloat(documentoActualizado.valor)),
      numero_formateado: documentoActualizado.numero_consecutivo.toString().padStart(4, '0')
    });
  } catch (error) {
    console.error('Error al actualizar documento:', error);
    res.status(500).json({ error: 'Error al actualizar documento' });
  }
};

const listarDocumentos = async (req, res) => {
  try {
    const { tipo, grupoId, limite = 50, pagina = 1 } = req.query;

    const whereClause = {};
    if (tipo) whereClause.tipo = tipo;
    if (grupoId) whereClause.grupo_empresa_id = grupoId;

    const offset = (parseInt(pagina) - 1) * parseInt(limite);

    const { count, rows: documentos } = await Documento.findAndCountAll({
      where: whereClause,
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ],
      order: [['numero_consecutivo', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(limite),
      offset
    });

    const resultado = documentos.map(doc => ({
      ...doc.toJSON(),
      valor_formateado: formatearNumero(doc.valor),
      numero_formateado: doc.numero_consecutivo.toString().padStart(4, '0')
    }));

    res.json({
      documentos: resultado,
      total: count,
      pagina: parseInt(pagina),
      totalPaginas: Math.ceil(count / parseInt(limite))
    });
  } catch (error) {
    console.error('Error al listar documentos:', error);
    res.status(500).json({ error: 'Error al listar documentos' });
  }
};

const convertirNumeroALetras = async (req, res) => {
  try {
    const { valor } = req.query;
    const numero = parseFloat(valor);

    if (isNaN(numero)) {
      return res.status(400).json({ error: 'Valor no válido' });
    }

    res.json({
      valor: numero,
      valor_formateado: formatearNumero(numero),
      valor_letras: numeroALetras(numero)
    });
  } catch (error) {
    console.error('Error al convertir número:', error);
    res.status(500).json({ error: 'Error al convertir número' });
  }
};

const listarCuentasCobro = async (req, res) => {
  try {
    const { pagado, grupoId, limite = 50, pagina = 1 } = req.query;

    const whereClause = { tipo: 'cuenta_cobro' };
    if (pagado !== undefined) whereClause.pagado = pagado === 'true';
    if (grupoId) whereClause.grupo_empresa_id = grupoId;

    const offset = (parseInt(pagina) - 1) * parseInt(limite);

    const { count, rows: documentos } = await Documento.findAndCountAll({
      where: whereClause,
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limite),
      offset
    });

    const resultado = documentos.map(doc => ({
      ...doc.toJSON(),
      valor_formateado: formatearNumero(doc.valor),
      numero_formateado: doc.numero_consecutivo.toString().padStart(4, '0')
    }));

    res.json({
      documentos: resultado,
      total: count,
      pagina: parseInt(pagina),
      totalPaginas: Math.ceil(count / parseInt(limite))
    });
  } catch (error) {
    console.error('Error al listar cuentas de cobro:', error);
    res.status(500).json({ error: 'Error al listar cuentas de cobro' });
  }
};

const actualizarEstadoPago = async (req, res) => {
  try {
    const { id } = req.params;
    const { pagado, fecha_pago, comentarios_pago } = req.body;

    const documento = await Documento.findByPk(id);
    if (!documento) {
      return res.status(404).json({ error: 'Documento no encontrado' });
    }

    await documento.update({
      pagado: pagado !== undefined ? pagado : documento.pagado,
      fecha_pago: fecha_pago || documento.fecha_pago,
      comentarios_pago: comentarios_pago !== undefined ? comentarios_pago : documento.comentarios_pago
    });

    const documentoActualizado = await Documento.findByPk(id, {
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ]
    });

    res.json({
      ...documentoActualizado.toJSON(),
      valor_formateado: formatearNumero(documentoActualizado.valor),
      numero_formateado: documentoActualizado.numero_consecutivo.toString().padStart(4, '0')
    });
  } catch (error) {
    console.error('Error al actualizar estado de pago:', error);
    res.status(500).json({ error: 'Error al actualizar estado de pago' });
  }
};

const marcarEnviado = async (req, res) => {
  try {
    const { id } = req.params;
    const { enviado, fecha_envio } = req.body;

    const documento = await Documento.findByPk(id);
    if (!documento) {
      return res.status(404).json({ error: 'Documento no encontrado' });
    }

    await documento.update({
      enviado: enviado !== undefined ? enviado : true,
      fecha_envio: fecha_envio || new Date().toISOString().split('T')[0]
    });

    const documentoActualizado = await Documento.findByPk(id, {
      include: [
        { model: GrupoEmpresa, as: 'grupo' },
        { model: EntidadLegal, as: 'entidad' }
      ]
    });

    res.json({
      ...documentoActualizado.toJSON(),
      valor_formateado: formatearNumero(documentoActualizado.valor),
      numero_formateado: documentoActualizado.numero_consecutivo.toString().padStart(4, '0')
    });
  } catch (error) {
    console.error('Error al marcar como enviado:', error);
    res.status(500).json({ error: 'Error al marcar como enviado' });
  }
};

module.exports = {
  crearDocumento,
  obtenerDocumento,
  buscarPorConsecutivo,
  actualizarDocumento,
  listarDocumentos,
  convertirNumeroALetras,
  listarCuentasCobro,
  actualizarEstadoPago,
  marcarEnviado
};
