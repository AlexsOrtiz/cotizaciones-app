require('dotenv').config();
const { sequelize, GrupoEmpresa, EntidadLegal, Documento } = require('../models');

const datosIniciales = async () => {
  try {
    await sequelize.authenticate();
    console.log('Conexión establecida.');

    // Sincronizar
    await sequelize.sync({ force: true });
    console.log('Tablas creadas.');

    // Crear grupos
    const grupoTecnoquimicas = await GrupoEmpresa.create({ nombre: 'TECNOQUIMICAS' });
    const grupoOdecopack = await GrupoEmpresa.create({ nombre: 'ODECOPACK' });
    const grupoColegio = await GrupoEmpresa.create({ nombre: 'COLEGIO BILINGUE CAMPESTRE COLOMBO BRITANICO' });
    const grupoIndugraficas = await GrupoEmpresa.create({ nombre: 'INDUGRAFICAS' });
    const grupoColdesivos = await GrupoEmpresa.create({ nombre: 'COLDESIVOS' });
    const grupoAdhesivos = await GrupoEmpresa.create({ nombre: 'ADHESIVOS INTERNACIONALES' });
    const grupoArpack = await GrupoEmpresa.create({ nombre: 'ARPACK' });
    const grupoInverteq = await GrupoEmpresa.create({ nombre: 'CONSTRUCTORA INVERTEQ' });

    console.log('Grupos creados.');

    // Crear entidades legales - TECNOQUIMICAS
    const entidadesTQ = await EntidadLegal.bulkCreate([
      { nombre: 'TECNOQUIMICAS S.A.', nit: '890.300.466-5', grupo_empresa_id: grupoTecnoquimicas.id },
      { nombre: 'TECNOSUR S.A.S', nit: '817.000.808-8', grupo_empresa_id: grupoTecnoquimicas.id },
      { nombre: 'TECNOFAR TQ S.A.S', nit: '817.003.055-2', grupo_empresa_id: grupoTecnoquimicas.id },
      { nombre: 'INVERSIONES TQ S.A.S', nit: '900.220.408-1', grupo_empresa_id: grupoTecnoquimicas.id },
      { nombre: 'TQ BRANDS SA', nit: '901.602.798-0', grupo_empresa_id: grupoTecnoquimicas.id },
      { nombre: 'TECNOCENDIS SAS', nit: '901.633.262-8', grupo_empresa_id: grupoTecnoquimicas.id },
      { nombre: 'FUNDACION UNIVERSITARIA CATOLICA', nit: '800.185.664-6', grupo_empresa_id: grupoTecnoquimicas.id }
    ]);

    // IDs de entidades TQ
    const tqSA = entidadesTQ[0].id;        // TECNOQUIMICAS S.A.
    const tecnofar = entidadesTQ[2].id;    // TECNOFAR TQ S.A.S
    const fundacion = entidadesTQ[6].id;   // FUNDACION UNIVERSITARIA CATOLICA

    // Otras entidades
    await EntidadLegal.bulkCreate([
      { nombre: 'ODECOPACK SAS', nit: '800176169-3', grupo_empresa_id: grupoOdecopack.id },
      { nombre: 'COLEGIO BILINGUE CAMPESTRE COLOMBO BRITANICO', nit: '900.048.893-2', grupo_empresa_id: grupoColegio.id },
      { nombre: 'INDUGRAFICAS S.A.S', nit: '890.304.375-1', grupo_empresa_id: grupoIndugraficas.id },
      { nombre: 'COLDESIVOS S.A.S', nit: '890.302.608-3', grupo_empresa_id: grupoColdesivos.id },
      { nombre: 'ADHESIVOS INTERNACIONALES S.A.S.', nit: '805.003.416-4', grupo_empresa_id: grupoAdhesivos.id },
      { nombre: 'ARPACK S.A.S', nit: '817.000.793-6', grupo_empresa_id: grupoArpack.id },
      { nombre: 'CONSTRUCTORA INVERTEQ S.A.S.', nit: '900.616.294-8', grupo_empresa_id: grupoInverteq.id }
    ]);

    console.log('Entidades legales creadas.');

    // INSERTAR DOCUMENTOS
    await Documento.bulkCreate([
      {
        numero_consecutivo: 110,
        tipo: 'cotizacion',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 1650000.00,
        concepto: 'QUINCE CENTROS DE MESA COLORES CÁLIDOS RECTANGULAR DE 60 CENTÍMETROS A 80.000 CADA UNO Y TRES RAMOS EN CANASTO A 150.000 CADA UNO. PARA EL 5 DE DICIEMBRE.',
        fecha: '2025-11-04',
        enviado: true,
        fecha_envio: '2025-11-04'
      },
      {
        numero_consecutivo: 109,
        tipo: 'cuenta_cobro',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 60000.00,
        concepto: 'TRANSPORTE DE ENVÍO DE VEINTIOCHO CENTROS DE MESA EN MARGARITA A 20.000 CADA UNO.',
        orden_compra: '101994986',
        fecha: '2025-11-08',
        enviado: true,
        fecha_envio: '2025-11-08'
      },
      {
        numero_consecutivo: 111,
        tipo: 'cotizacion',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tecnofar,
        valor: 300000.00,
        concepto: 'CINCO CENTROS DE MESA A 60.000 CADA UNO. PARA EL VIERNES 7 DE NOVIEMBRE.',
        fecha: '2025-11-08',
        enviado: true,
        fecha_envio: '2025-11-08'
      },
      {
        numero_consecutivo: 4,
        tipo: 'cuenta_cobro',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: fundacion,
        valor: 1000000.00,
        concepto: 'DOCE METROS DE GUIRNALDA EN FLORES TROPICALES PARA GRADO. PARA EL 3 DE DICIEMBRE.',
        fecha: '2025-11-08',
        enviado: true,
        fecha_envio: '2025-11-08'
      },
      {
        numero_consecutivo: 110,
        tipo: 'cuenta_cobro',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 1650000.00,
        concepto: 'QUINCE CENTROS DE MESA COLORES CÁLIDOS RECTANGULAR DE 60 CENTÍMETROS A 80.000 CADA UNO Y TRES RAMOS EN CANASTO A 150.000 CADA UNO. PARA EL 5 DE DICIEMBRE.',
        orden_compra: '101998114',
        fecha: '2025-11-18',
        enviado: true,
        fecha_envio: '2025-11-18'
      },
      {
        numero_consecutivo: 111,
        tipo: 'cuenta_cobro',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tecnofar,
        valor: 300000.00,
        concepto: 'CINCO CENTROS DE MESA A 60.000 CADA UNO PARA EL VIERNES 7 DE NOVIEMBRE.',
        orden_compra: '372001040',
        fecha: '2025-11-18',
        enviado: true,
        fecha_envio: '2025-11-18'
      },
      {
        numero_consecutivo: 112,
        tipo: 'cotizacion',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 400000.00,
        concepto: 'CINCO CENTROS DE MESA A 80.000 CADA UNO PARA VIVE TQ OTORRINOS 28 DE NOVIEMBRE.',
        fecha: '2025-11-19',
        enviado: true,
        fecha_envio: '2025-11-19'
      },
      {
        numero_consecutivo: 113,
        tipo: 'cotizacion',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 800000.00,
        concepto: 'DIEZ CENTROS DE MESA A 80.000 CADA UNO PARA EL 28 DE NOVIEMBRE.',
        fecha: '2025-11-19',
        enviado: true,
        fecha_envio: '2025-11-19'
      },
      {
        numero_consecutivo: 114,
        tipo: 'cotizacion',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 1200000.00,
        concepto: 'CORONA ADVIENTO Y RAMO RECTANGULAR CON FLORES ARTIFICIALES Y NATURALES DE NAVIDAD.',
        fecha: '2025-11-21',
        enviado: true,
        fecha_envio: '2025-11-21'
      },
      {
        numero_consecutivo: 115,
        tipo: 'cotizacion',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 700000.00,
        concepto: 'CORONA ADVIENTO Y RAMO RECTANGULAR CON FLORES NATURALES DE NAVIDAD.',
        fecha: '2025-11-23',
        enviado: true,
        fecha_envio: '2025-11-23'
      },
      {
        numero_consecutivo: 116,
        tipo: 'cotizacion',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tecnofar,
        valor: 480000.00,
        concepto: 'SEIS CENTROS DE MESA A OCHENTA MIL CADA UNO PARA EL VIERNES 28 DE NOVIEMBRE.',
        fecha: '2025-11-25',
        enviado: true,
        fecha_envio: '2025-11-25'
      },
      {
        numero_consecutivo: 113,
        tipo: 'cuenta_cobro',
        grupo_empresa_id: grupoTecnoquimicas.id,
        entidad_legal_id: tqSA,
        valor: 800000.00,
        concepto: 'DECORACIÓN CENTROS DE MESA PARA EVENTO VIVE TQ DEL 28 DE NOVIEMBRE.',
        orden_compra: '340204440',
        fecha: '2025-11-25',
        enviado: true,
        fecha_envio: '2025-11-25'
      }
    ]);

    console.log('Documentos creados.');
    process.exit(0);

  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

datosIniciales();
