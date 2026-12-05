import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api, setCsrfToken, apiMessage } from '../services/api';
import { validateSession } from '../utils/contracts';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const isPreview = useLocation().pathname.replace(/\/$/, '') === '/preview';
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('checking');
  const [sessionError, setSessionError] = useState('');
  useEffect(() => {
    if (isPreview) { setStatus('anonymous'); setUser(null); setCsrfToken(undefined); setSessionError(''); return; }
    setStatus('checking');
    let active = true;
    function expire() { setUser(null); setCsrfToken(undefined); setStatus('anonymous'); setSessionError('Your session expired. Please sign in again.'); }
    window.addEventListener('admin:unauthorized', expire);
    api.get('/auth/me').then(({ data }) => {
      validateSession(data?.data);
      if (active) { setUser(data.data.user); setCsrfToken(data.data.csrfToken); setStatus('authenticated'); }
    }).catch(error => {
      if (active) { setStatus('anonymous'); if (error.response?.status !== 401) setSessionError(apiMessage(error, 'GET /auth/me')); }
    });
    return () => { active = false; window.removeEventListener('admin:unauthorized', expire); };
  }, [isPreview]);
  async function login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    validateSession(data?.data);
    setCsrfToken(data.data.csrfToken); setUser(data.data.user); setStatus('authenticated'); setSessionError('');
  }
  async function logout() {
    await api.post('/auth/logout');
    setCsrfToken(undefined); setUser(null); setStatus('anonymous');
  }
  return <AuthContext.Provider value={{ user, status, sessionError, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
