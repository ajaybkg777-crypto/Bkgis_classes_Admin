import { publicSiteUrl } from '../config/publicSite';
import { useState, useRef, useEffect } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, ArrowUpRight, LogOut, X, ShieldCheck } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiMessage } from '../services/api';
export default function AdminLayout({ preview = false }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const dialog = useRef(null);
  useEffect(() => { if (!open) return; const close = e => { if (e.key === 'Escape') setOpen(false); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, [open]);
  async function confirmLogout() { setPending(true); try { await logout(); dialog.current.close(); } catch (error) { toast(apiMessage(error, 'POST /auth/logout'), 'error'); } finally { setPending(false); } }
  return <div className="admin-shell"><a className="skip-link" href="#main-content">Skip to content</a><Sidebar open={open} onClose={() => setOpen(false)} preview={preview} /><div className="workspace"><header className="topbar"><div className="topbar-heading"><button className="icon-button mobile-menu" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={22} /></button><span className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></span></div><div className="topbar-actions"><a className="website-link" href={publicSiteUrl} target="_blank" rel="noreferrer">Visit website <ArrowUpRight size={16} /></a><span className="topbar-divider" /><div className="account-avatar">{preview ? <ShieldCheck size={19} /> : (user?.name || 'A').slice(0, 1).toUpperCase()}</div><div className="account-text"><strong>{preview ? 'Layout preview' : user?.name || 'Staff member'}</strong><small>{preview ? 'No account connected' : user?.role || 'Authorized staff'}</small></div>{preview ? <Link to="/login" className="button small outline">Sign in</Link> : <button className="icon-button" aria-label="Sign out" onClick={() => dialog.current.showModal()}><LogOut size={19} /></button>}</div></header><main id="main-content" className="main-content"><Outlet /></main><footer className="workspace-footer"><span>© {new Date().getFullYear()} BKG Classes. Every student, a possibility.</span><span>Institute management portal</span></footer></div><dialog ref={dialog} className="confirm-dialog"><div className="section-heading"><h2>Sign out?</h2><button className="icon-button" aria-label="Close dialog" disabled={pending} onClick={() => dialog.current.close()}><X size={20} /></button></div><p>You will need to sign in again to access your workspace.</p><div className="dialog-actions"><button className="button outline" disabled={pending} onClick={() => dialog.current.close()}>Cancel</button><button className="button primary" disabled={pending} onClick={confirmLogout}>{pending ? 'Signing out…' : 'Sign out'}</button></div></dialog></div>;
}
