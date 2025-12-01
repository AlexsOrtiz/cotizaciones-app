import { useState, useEffect } from 'react';
import { listarDocumentos } from '../services/api';

function ListaDocumentos({ grupos, onEditar }) {
  const [documentos, setDocumentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    tipo: '',
    grupoId: ''
  });
  const [paginacion, setPaginacion] = useState({
    pagina: 1,
    total: 0,
    totalPaginas: 0
  });

  const cargarDocumentos = async (pagina = 1) => {
    setLoading(true);
    try {
      const response = await listarDocumentos({
        tipo: filtros.tipo || undefined,
        grupoId: filtros.grupoId || undefined,
        pagina,
        limite: 20
      });
      setDocumentos(response.data.documentos);
      setPaginacion({
        pagina: response.data.pagina,
        total: response.data.total,
        totalPaginas: response.data.totalPaginas
      });
    } catch (error) {
      console.error('Error cargando documentos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDocumentos(1);
  }, [filtros]);

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="card">
      <h2>Historial de Documentos</h2>

      <div className="form-row" style={{ marginBottom: '20px' }}>
        <div className="form-group">
          <label>Filtrar por tipo</label>
          <select name="tipo" value={filtros.tipo} onChange={handleFiltroChange}>
            <option value="">Todos</option>
            <option value="cotizacion">Cotizaciones</option>
            <option value="cuenta_cobro">Cuentas de Cobro</option>
          </select>
        </div>

        <div className="form-group">
          <label>Filtrar por grupo</label>
          <select name="grupoId" value={filtros.grupoId} onChange={handleFiltroChange}>
            <option value="">Todos los grupos</option>
            {grupos.map(grupo => (
              <option key={grupo.id} value={grupo.id}>
                {grupo.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando documentos...</p>
        </div>
      ) : documentos.length === 0 ? (
        <div className="info-box">
          No hay documentos registrados con los filtros seleccionados.
        </div>
      ) : (
        <>
          <div className="info-box">
            Mostrando {documentos.length} de {paginacion.total} documentos
          </div>

          <div className="documento-lista">
            {documentos.map(doc => (
              <div key={doc.id} className="documento-item">
                <div className="info">
                  <span className="numero">#{doc.numero_formateado}</span>
                  <span className={`tipo ${doc.tipo}`}>
                    {doc.tipo === 'cotizacion' ? 'COTIZACIÓN' : 'CUENTA DE COBRO'}
                  </span>
                  <div className="empresa">
                    {doc.entidad.nombre}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#888' }}>
                    {doc.grupo.nombre}
                  </div>
                  {doc.orden_compra && (
                    <div style={{ fontSize: '0.85rem', color: '#666' }}>
                      OC: {doc.orden_compra}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="valor">$ {doc.valor_formateado}</div>
                  <div style={{ fontSize: '0.85rem', color: '#666' }}>{doc.fecha}</div>
                  <button
                    className="btn btn-warning"
                    style={{ padding: '6px 12px', fontSize: '0.9rem', marginTop: '10px' }}
                    onClick={() => onEditar(doc)}
                  >
                    Editar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {paginacion.totalPaginas > 1 && (
            <div className="btn-group" style={{ justifyContent: 'center', marginTop: '20px' }}>
              <button
                className="btn btn-secondary"
                disabled={paginacion.pagina === 1}
                onClick={() => cargarDocumentos(paginacion.pagina - 1)}
              >
                ← Anterior
              </button>
              <span style={{ padding: '12px 20px', backgroundColor: '#f0f0f0', borderRadius: '8px' }}>
                Página {paginacion.pagina} de {paginacion.totalPaginas}
              </span>
              <button
                className="btn btn-secondary"
                disabled={paginacion.pagina === paginacion.totalPaginas}
                onClick={() => cargarDocumentos(paginacion.pagina + 1)}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ListaDocumentos;
