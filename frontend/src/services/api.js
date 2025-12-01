import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Empresas
export const obtenerGrupos = () => api.get('/empresas/grupos');
export const obtenerEntidades = () => api.get('/empresas/entidades');
export const obtenerSiguienteConsecutivo = (grupoId) =>
  api.get(`/empresas/grupos/${grupoId}/consecutivo`);

// Documentos
export const crearDocumento = (data) => api.post('/documentos', data);
export const obtenerDocumento = (id) => api.get(`/documentos/${id}`);
export const buscarPorConsecutivo = (numero, grupoId) =>
  api.get('/documentos/buscar', { params: { numero, grupoId } });
export const actualizarDocumento = (id, data) => api.put(`/documentos/${id}`, data);
export const listarDocumentos = (params) => api.get('/documentos', { params });
export const convertirNumero = (valor) =>
  api.get('/documentos/convertir', { params: { valor } });

// Control de pagos
export const listarCuentasCobro = (params) => api.get('/documentos/cuentas-cobro', { params });
export const actualizarEstadoPago = (id, data) => api.put(`/documentos/${id}/pago`, data);
export const marcarEnviado = (id, data) => api.put(`/documentos/${id}/enviado`, data);

export default api;
