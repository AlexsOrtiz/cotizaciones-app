import { useState, useEffect } from 'react';
import { listarCuentasCobro, actualizarEstadoPago, marcarEnviado } from '../services/api';

function ControlPagos({ grupos }) {
  const [cuentas, setCuentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    pagado: '',
    grupoId: ''
  });
  const [modalAbierto, setModalAbierto] = useState(null);
  const [datosPago, setDatosPago] = useState({
    pagado: false,
    fecha_pago: '',
    comentarios_pago: ''
  });

  const cargarCuentas = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtros.pagado !== '') params.pagado = filtros.pagado;
      if (filtros.grupoId) params.grupoId = filtros.grupoId;

      const response = await listarCuentasCobro(params);
      setCuentas(response.data.documentos);
    } catch (error) {
      console.error('Error cargando cuentas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCuentas();
  }, [filtros]);

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  const abrirModalPago = (cuenta) => {
    setModalAbierto(cuenta);
    setDatosPago({
      pagado: cuenta.pagado || false,
      fecha_pago: cuenta.fecha_pago || new Date().toISOString().split('T')[0],
      comentarios_pago: cuenta.comentarios_pago || ''
    });
  };

  const cerrarModal = () => {
    setModalAbierto(null);
    setDatosPago({ pagado: false, fecha_pago: '', comentarios_pago: '' });
  };

  const guardarPago = async () => {
    try {
      await actualizarEstadoPago(modalAbierto.id, datosPago);
      cerrarModal();
      cargarCuentas();
    } catch (error) {
      console.error('Error actualizando pago:', error);
      alert('Error al actualizar el estado de pago');
    }
  };

  const toggleEnviado = async (cuenta) => {
    try {
      await marcarEnviado(cuenta.id, { enviado: !cuenta.enviado });
      cargarCuentas();
    } catch (error) {
      console.error('Error marcando enviado:', error);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    const [year, month, day] = fecha.split('-');
    return `${day}/${month}/${year}`;
  };

  // Calcular totales
  const totalPendiente = cuentas
    .filter(c => !c.pagado)
    .reduce((sum, c) => sum + parseFloat(c.valor), 0);
  const totalPagado = cuentas
    .filter(c => c.pagado)
    .reduce((sum, c) => sum + parseFloat(c.valor), 0);

  return (
    <div className="card">
      <h2>Control de Pagos - Cuentas de Cobro</h2>

      {/* Resumen */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div className="info-box" style={{ flex: 1, minWidth: '200px', backgroundColor: '#fff3cd' }}>
          <strong>Pendiente por cobrar:</strong>
          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#856404' }}>
            $ {totalPendiente.toLocaleString('es-CO')}
          </div>
        </div>
        <div className="info-box success" style={{ flex: 1, minWidth: '200px' }}>
          <strong>Total cobrado:</strong>
          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#155724' }}>
            $ {totalPagado.toLocaleString('es-CO')}
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="form-row" style={{ marginBottom: '20px' }}>
        <div className="form-group">
          <label>Estado de pago</label>
          <select name="pagado" value={filtros.pagado} onChange={handleFiltroChange}>
            <option value="">Todos</option>
            <option value="false">Pendientes</option>
            <option value="true">Pagados</option>
          </select>
        </div>
        <div className="form-group">
          <label>Grupo / Empresa</label>
          <select name="grupoId" value={filtros.grupoId} onChange={handleFiltroChange}>
            <option value="">Todos</option>
            {grupos.map(grupo => (
              <option key={grupo.id} value={grupo.id}>{grupo.nombre}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Lista de cuentas */}
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando cuentas de cobro...</p>
        </div>
      ) : cuentas.length === 0 ? (
        <div className="info-box">No hay cuentas de cobro registradas.</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', textAlign: 'left' }}>
                <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>#</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Empresa</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Valor</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Creado</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Enviado</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Estado</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cuentas.map(cuenta => (
                <tr key={cuenta.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>
                    {cuenta.numero_formateado}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div>{cuenta.entidad.nombre}</div>
                    <small style={{ color: '#666' }}>{cuenta.concepto.substring(0, 50)}...</small>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '500' }}>
                    $ {cuenta.valor_formateado}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {formatearFecha(cuenta.fecha)}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => toggleEnviado(cuenta)}
                      style={{
                        padding: '4px 10px',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        backgroundColor: cuenta.enviado ? '#28a745' : '#6c757d',
                        color: 'white',
                        fontSize: '0.85rem'
                      }}
                    >
                      {cuenta.enviado ? `✓ ${formatearFecha(cuenta.fecha_envio)}` : 'No enviado'}
                    </button>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '4px',
                      backgroundColor: cuenta.pagado ? '#d4edda' : '#fff3cd',
                      color: cuenta.pagado ? '#155724' : '#856404',
                      fontSize: '0.85rem'
                    }}>
                      {cuenta.pagado ? `✓ Pagado ${formatearFecha(cuenta.fecha_pago)}` : 'Pendiente'}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                      onClick={() => abrirModalPago(cuenta)}
                    >
                      {cuenta.pagado ? 'Ver/Editar' : 'Registrar pago'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de pago */}
      {modalAbierto && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '12px',
            maxWidth: '500px',
            width: '90%',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <h3 style={{ marginBottom: '20px' }}>
              Registrar Pago - #{modalAbierto.numero_formateado}
            </h3>

            <div className="info-box" style={{ marginBottom: '20px' }}>
              <strong>{modalAbierto.entidad.nombre}</strong>
              <div>Valor: $ {modalAbierto.valor_formateado}</div>
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  checked={datosPago.pagado}
                  onChange={(e) => setDatosPago(prev => ({ ...prev, pagado: e.target.checked }))}
                  style={{ width: '20px', height: '20px' }}
                />
                <span style={{ fontSize: '1.1rem' }}>Marcar como pagado</span>
              </label>
            </div>

            {datosPago.pagado && (
              <div className="form-group">
                <label>Fecha de pago</label>
                <input
                  type="date"
                  value={datosPago.fecha_pago}
                  onChange={(e) => setDatosPago(prev => ({ ...prev, fecha_pago: e.target.value }))}
                />
              </div>
            )}

            <div className="form-group">
              <label>Comentarios (opcional)</label>
              <textarea
                value={datosPago.comentarios_pago}
                onChange={(e) => setDatosPago(prev => ({ ...prev, comentarios_pago: e.target.value }))}
                placeholder="Ej: Transferencia Bancolombia, consignación, etc."
                rows={3}
              />
            </div>

            <div className="btn-group" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={cerrarModal}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={guardarPago}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ControlPagos;
