import { createBackendConnection,installBackendGate } from './backendConnection';
import { installColdStartRecovery } from './coldStartRecovery';
import axios from 'axios';
export const api = axios.create({
  baseURL: import.meta.env.PROD ? '/api/v1' : (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api/v1'),
  timeout: 60_000, withCredentials: true, headers: { Accept: 'application/json' },
});
// JWT belongs in a server-issued HttpOnly cookie, never in localStorage.
// Every private endpoint must enforce backend authorization.
let csrfToken;
export function setCsrfToken(token) { csrfToken = token; }
api.interceptors.request.use(config => {
  if (csrfToken && !['get', 'head', 'options'].includes(config.method)) config.headers['X-CSRF-Token'] = csrfToken;
  return config;
});
api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && !error.config?.url?.startsWith('/auth/')) window.dispatchEvent(new Event('admin:unauthorized'));
  return Promise.reject(error);
});
export function apiMessage(error, endpoint) {
  const status = error.response?.status;
  if (status === 404 || status === 501) return endpoint + ' is not implemented on the backend yet.';
  if (status === 401) return 'Your email or password is incorrect, or your session has expired.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  return 'Unable to connect to the service. Check that the backend is running and try again.';
}

const readiness=axios.create({baseURL:api.defaults.baseURL,withCredentials:true});
export const backendConnection=createBackendConnection({probe:async timeout=>{
  const response=await readiness.get('/ready',{timeout,headers:{'Cache-Control':'no-cache'}});
  return response.data?.data?.status==='ready';
}});
installBackendGate(api,backendConnection);
installColdStartRecovery(api);
