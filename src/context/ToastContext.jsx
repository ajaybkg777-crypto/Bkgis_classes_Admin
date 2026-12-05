import { createContext, useContext, useEffect, useState } from 'react';
import { X, CircleCheck, CircleAlert } from 'lucide-react';
const ToastContext = createContext(null);
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 6000); return () => clearTimeout(timer); }, [toast]);
  return <ToastContext.Provider value={(message, type = 'success') => setToast({ message, type })}>{children}{toast && <div className={'toast ' + toast.type} role="status">{toast.type === 'error' ? <CircleAlert size={20} /> : <CircleCheck size={20} />}<span>{toast.message}</span><button aria-label="Dismiss notification" onClick={() => setToast(null)}><X size={18} /></button></div>}</ToastContext.Provider>;
}
export function useToast() { return useContext(ToastContext); }
