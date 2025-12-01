import { useState, useEffect } from 'react';
import { crearDocumento, actualizarDocumento, convertirNumero, obtenerSiguienteConsecutivo } from '../services/api';
import VistaPrevia from './VistaPrevia';

function FormularioDocumento({ grupos, entidades, documentoEditar, onCancelarEdicion }) {
  const [formData, setFormData] = useState({
    tipo: 'cotizacion',
    entidad_legal_id: '',
    valor: '',
    concepto: '',
    orden_compra: '',
    fecha: new Date().toISOString().split('T')[0]
  });
  const [valorLetras, setValorLetras] = useState('');
  const [valorFormateado, setValorFormateado] = useState('');
  const [siguienteConsecutivo, setSiguienteConsecutivo] = useState(null);
  const [entidadSeleccionada, setEntidadSeleccionada] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [mostrarPrevia, setMostrarPrevia] = useState(false);
  const [documentoCreado, setDocumentoCreado] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (documentoEditar) {
      setFormData({
        tipo: documentoEditar.tipo,
        entidad_legal_id: documentoEditar.entidad_legal_id.toString(),
        valor: documentoEditar.valor,
        concepto: documentoEditar.concepto,
        orden_compra: documentoEditar.orden_compra || '',
        fecha: documentoEditar.fecha
      });
      setValorLetras(documentoEditar.valor_letras);
      setValorFormateado(documentoEditar.valor_formateado);
      setEntidadSeleccionada(documentoEditar.entidad);
    }
  }, [documentoEditar]);

  useEffect(() => {
    if (formData.entidad_legal_id) {
      const entidad = entidades.find(e => e.id.toString() === formData.entidad_legal_id);
      setEntidadSeleccionada(entidad);

      if (entidad && !documentoEditar) {
        obtenerSiguienteConsecutivo(entidad.grupo_empresa_id)
          .then(res => setSiguienteConsecutivo(res.data.siguiente))
          .catch(err => console.error('Error obteniendo consecutivo:', err));
      }
    }
  }, [formData.entidad_legal_id, entidades, documentoEditar]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.valor && !isNaN(parseFloat(formData.valor))) {
        convertirNumero(formData.valor)
          .then(res => {
            setValorLetras(res.data.valor_letras);
            setValorFormateado(res.data.valor_formateado);
          })
          .catch(err => console.error('Error convirtiendo número:', err));
      } else {
        setValorLetras('');
        setValorFormateado('');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [formData.valor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'concepto' ? value.toUpperCase() : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensaje(null);

    try {
      let response;

      if (documentoEditar) {
        response = await actualizarDocumento(documentoEditar.id, {
          ...formData,
          valor: parseFloat(formData.valor)
        });
        setMensaje({ tipo: 'success', texto: 'Documento actualizado correctamente' });
      } else {
        response = await crearDocumento({
          ...formData,
          valor: parseFloat(formData.valor)
        });
        setMensaje({
          tipo: 'success',
          texto: `${formData.tipo === 'cotizacion' ? 'Cotización' : 'Cuenta de cobro'} #${response.data.numero_formateado} creada correctamente`
        });
      }

      setDocumentoCreado(response.data);
      setMostrarPrevia(true);

      if (!documentoEditar) {
        // Actualizar consecutivo
        if (entidadSeleccionada) {
          obtenerSiguienteConsecutivo(entidadSeleccionada.grupo_empresa_id)
            .then(res => setSiguienteConsecutivo(res.data.siguiente))
            .catch(err => console.error('Error obteniendo consecutivo:', err));
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setMensaje({
        tipo: 'error',
        texto: error.response?.data?.error || 'Error al procesar el documento'
      });
    } finally {
      setLoading(false);
    }
  };

  const limpiarFormulario = () => {
    setFormData({
      tipo: 'cotizacion',
      entidad_legal_id: '',
      valor: '',
      concepto: '',
      orden_compra: '',
      fecha: new Date().toISOString().split('T')[0]
    });
    setValorLetras('');
    setValorFormateado('');
    setDocumentoCreado(null);
    setMostrarPrevia(false);
    setMensaje(null);
    if (onCancelarEdicion) onCancelarEdicion();
  };

  const entidadesAgrupadas = grupos.map(grupo => ({
    ...grupo,
    entidades: entidades.filter(e => e.grupo_empresa_id === grupo.id)
  }));

  if (mostrarPrevia && documentoCreado) {
    return (
      <div>
        <div className="btn-group">
          <button className="btn btn-secondary" onClick={() => setMostrarPrevia(false)}>
            ← Volver al formulario
          </button>
          <button className="btn btn-primary" onClick={limpiarFormulario}>
            Crear nuevo documento
          </button>
        </div>
        <VistaPrevia documento={documentoCreado} />
      </div>
    );
  }

  return (
    <div className="card">
      <h2>
        {documentoEditar
          ? `Editando ${documentoEditar.tipo === 'cotizacion' ? 'Cotización' : 'Cuenta de Cobro'} #${documentoEditar.numero_consecutivo.toString().padStart(4, '0')}`
          : 'Crear Nuevo Documento'
        }
      </h2>

      {mensaje && (
        <div className={`info-box ${mensaje.tipo}`}>
          {mensaje.texto}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Tipo de Documento</label>
            <select
              name="tipo"
              value={formData.tipo}
              onChange={handleChange}
              disabled={!!documentoEditar}
            >
              <option value="cotizacion">Cotización</option>
              <option value="cuenta_cobro">Cuenta de Cobro</option>
            </select>
          </div>

          <div className="form-group">
            <label>Fecha</label>
            <input
              type="date"
              name="fecha"
              value={formData.fecha}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Empresa / Entidad Legal</label>
          <select
            name="entidad_legal_id"
            value={formData.entidad_legal_id}
            onChange={handleChange}
            required
            disabled={!!documentoEditar}
          >
            <option value="">Seleccionar empresa...</option>
            {entidadesAgrupadas.map(grupo => (
              <optgroup key={grupo.id} label={`── ${grupo.nombre} ──`}>
                {grupo.entidades.map(entidad => (
                  <option key={entidad.id} value={entidad.id}>
                    {entidad.nombre} - NIT: {entidad.nit}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {entidadSeleccionada && !documentoEditar && (
          <div className="info-box">
            <strong>Grupo:</strong> {entidadSeleccionada.grupo?.nombre}
            <br />
            <strong>Siguiente consecutivo:</strong> {siguienteConsecutivo?.toString().padStart(4, '0') || '...'}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>Valor (COP)</label>
            <input
              type="number"
              name="valor"
              value={formData.valor}
              onChange={handleChange}
              placeholder="Ej: 700000"
              min="0"
              step="1"
              required
            />
          </div>

          <div className="form-group">
            <label>Orden de Compra (Opcional)</label>
            <input
              type="text"
              name="orden_compra"
              value={formData.orden_compra}
              onChange={handleChange}
              placeholder="Número de OC de la empresa"
            />
          </div>
        </div>

        {valorLetras && (
          <div className="valor-display">
            <div className="monto">$ {valorFormateado}</div>
            <div className="letras">{valorLetras}</div>
          </div>
        )}

        <div className="form-group">
          <label>Concepto / Descripción</label>
          <textarea
            name="concepto"
            value={formData.concepto}
            onChange={handleChange}
            placeholder="DESCRIPCIÓN DEL SERVICIO O PRODUCTO..."
            required
          />
          <small style={{ color: '#666' }}>
            El texto se convertirá automáticamente a mayúsculas
          </small>
        </div>

        <div className="btn-group">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Procesando...' : (documentoEditar ? 'Actualizar Documento' : 'Crear Documento')}
          </button>
          {documentoEditar && (
            <button type="button" className="btn btn-secondary" onClick={limpiarFormulario}>
              Cancelar Edición
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default FormularioDocumento;
