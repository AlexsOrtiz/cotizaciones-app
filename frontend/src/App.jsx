import { useState, useEffect } from 'react';
import FormularioDocumento from './components/FormularioDocumento';
import BuscarDocumento from './components/BuscarDocumento';
import ListaDocumentos from './components/ListaDocumentos';
import ControlPagos from './components/ControlPagos';
import { obtenerGrupos, obtenerEntidades } from './services/api';

function App() {
  const [tab, setTab] = useState('nuevo');
  const [grupos, setGrupos] = useState([]);
  const [entidades, setEntidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [documentoEditar, setDocumentoEditar] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [gruposRes, entidadesRes] = await Promise.all([
        obtenerGrupos(),
        obtenerEntidades()
      ]);
      setGrupos(gruposRes.data);
      setEntidades(entidadesRes.data);
      setError(null);
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setError('Error al conectar con el servidor. Verifica que el backend esté corriendo.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (documento) => {
    setDocumentoEditar(documento);
    setTab('nuevo');
  };

  const handleNuevoDocumento = () => {
    setDocumentoEditar(null);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="header">
        <h1>COTIZACIONES Y CUENTAS DE COBRO</h1>
        <p>RUBER ORTIZ - CC: 94505746</p>
      </header>

      {error && (
        <div className="info-box error">
          {error}
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab-btn ${tab === 'nuevo' ? 'active' : ''}`}
          onClick={() => { setTab('nuevo'); handleNuevoDocumento(); }}
        >
          Nuevo Documento
        </button>
        <button
          className={`tab-btn ${tab === 'buscar' ? 'active' : ''}`}
          onClick={() => setTab('buscar')}
        >
          Buscar / Editar
        </button>
        <button
          className={`tab-btn ${tab === 'historial' ? 'active' : ''}`}
          onClick={() => setTab('historial')}
        >
          Historial
        </button>
        <button
          className={`tab-btn ${tab === 'pagos' ? 'active' : ''}`}
          onClick={() => setTab('pagos')}
        >
          Control de Pagos
        </button>
      </div>

      {tab === 'nuevo' && (
        <FormularioDocumento
          grupos={grupos}
          entidades={entidades}
          documentoEditar={documentoEditar}
          onCancelarEdicion={handleNuevoDocumento}
        />
      )}

      {tab === 'buscar' && (
        <BuscarDocumento
          grupos={grupos}
          onEditar={handleEditar}
        />
      )}

      {tab === 'historial' && (
        <ListaDocumentos
          grupos={grupos}
          onEditar={handleEditar}
        />
      )}

      {tab === 'pagos' && (
        <ControlPagos grupos={grupos} />
      )}
    </div>
  );
}

export default App;
