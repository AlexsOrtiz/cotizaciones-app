import { useState } from 'react';
import { buscarPorConsecutivo } from '../services/api';
import VistaPrevia from './VistaPrevia';

function BuscarDocumento({ grupos, onEditar }) {
  const [numero, setNumero] = useState('');
  const [grupoId, setGrupoId] = useState('');
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [buscado, setBuscado] = useState(false);
  const [documentoVer, setDocumentoVer] = useState(null);

  const handleBuscar = async (e) => {
    e.preventDefault();
    if (!numero) return;

    setLoading(true);
    setBuscado(true);

    try {
      const response = await buscarPorConsecutivo(numero, grupoId || undefined);
      setResultados(response.data);
    } catch (error) {
      console.error('Error buscando:', error);
      setResultados([]);
    } finally {
      setLoading(false);
    }
  };

  if (documentoVer) {
    return (
      <div>
        <div className="btn-group" style={{ marginBottom: '20px' }}>
          <button className="btn btn-secondary" onClick={() => setDocumentoVer(null)}>
            ← Volver a resultados
          </button>
          <button className="btn btn-warning" onClick={() => { onEditar(documentoVer); setDocumentoVer(null); }}>
            Editar documento
          </button>
        </div>
        <VistaPrevia documento={documentoVer} />
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Buscar Documento</h2>

      <form onSubmit={handleBuscar}>
        <div className="search-section">
          <div className="form-group">
            <label>Número de Consecutivo</label>
            <input
              type="number"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="Ej: 1, 2, 3..."
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Filtrar por Grupo (Opcional)</label>
            <select value={grupoId} onChange={(e) => setGrupoId(e.target.value)}>
              <option value="">Todos los grupos</option>
              {grupos.map(grupo => (
                <option key={grupo.id} value={grupo.id}>
                  {grupo.nombre}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading || !numero}>
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>
      </form>

      {buscado && (
        <div className="documento-lista">
          {resultados.length === 0 ? (
            <div className="info-box warning">
              No se encontraron documentos con el número {numero.padStart(4, '0')}
            </div>
          ) : (
            <>
              <h3>Resultados encontrados: {resultados.length}</h3>
              {resultados.map(doc => (
                <div key={doc.id} className="documento-item">
                  <div className="info">
                    <span className="numero">#{doc.numero_formateado}</span>
                    <span className={`tipo ${doc.tipo}`}>
                      {doc.tipo === 'cotizacion' ? 'COTIZACIÓN' : 'CUENTA DE COBRO'}
                    </span>
                    <div className="empresa">
                      {doc.entidad.nombre} - {doc.grupo.nombre}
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
                    <div className="btn-group" style={{ marginTop: '10px', justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.9rem' }}
                        onClick={() => setDocumentoVer(doc)}
                      >
                        Ver
                      </button>
                      <button
                        className="btn btn-warning"
                        style={{ padding: '6px 12px', fontSize: '0.9rem' }}
                        onClick={() => onEditar(doc)}
                      >
                        Editar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default BuscarDocumento;
