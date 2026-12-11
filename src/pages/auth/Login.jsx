import { useEffect,useRef,useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, LoaderCircle, BookOpen, Sparkles } from 'lucide-react';
import { loginDestination } from '../../utils/routing';
import Brand from '../../components/common/Brand';
import { useAuth } from '../../context/AuthContext';
import { apiMessage } from '../../services/api';

export default function Login() {
  const { login, status, sessionError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = loginDestination(location.state?.from);
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const submitting=useRef(false);
  const [cooldown,setCooldown]=useState(0);
  useEffect(()=>{if(!cooldown)return;const timer=setTimeout(()=>setCooldown(value=>Math.max(0,value-1)),1000);return()=>clearTimeout(timer);},[cooldown]);
  if (status === 'authenticated') return <Navigate to={destination} replace />;
  async function submit(event) {
    event.preventDefault(); if(submitting.current||cooldown||status==='checking')return;submitting.current=true;setError('');setPending(true);
    const fields = new FormData(event.currentTarget);
    try { await login({ email: fields.get('email').trim(), password: fields.get('password'), remember: fields.get('remember') === 'on' }); navigate(destination, { replace: true }); }
    catch (err) { setError(apiMessage(err, 'POST /auth/login')); if(err.response?.status===429){const raw=err.response.headers?.['retry-after'];const seconds=/^\d+$/.test(String(raw||''))?Number(raw):60;setCooldown(Math.max(1,Math.min(seconds,86400)));} }
    finally { submitting.current=false;setPending(false); }
  }
  return <main className="login-page"><section className="login-story"><Brand /><div className="story-copy"><span className="eyebrow gold"><Sparkles size={15} /> THE NEXT CHAPTER STARTS HERE</span><h1>Great futures.<br />Thoughtfully <em>managed.</em></h1><p>A dedicated space for the people behind every student's success.</p><div className="story-features"><span><BookOpen size={20} /> Academics, brought together</span><span><ShieldCheck size={20} /> Built for your trusted team</span></div></div><footer>One institute. Endless possibilities.<span>EST. BKG CLASSES</span></footer><div className="story-orbit" aria-hidden="true" /></section>
    <section className="login-form-area"><Link to="/preview" className="preview-link">Explore the panel layout <ArrowRight size={16} /></Link><div className="login-form-wrap"><span className="login-symbol"><LockKeyhole size={25} /></span><span className="eyebrow">ADMIN PORTAL</span><h2>Welcome back.</h2><p className="muted">Sign in to manage a brighter tomorrow.</p><form onSubmit={submit}>
      <label htmlFor="email">Email address</label><div className="input-wrap"><Mail size={18} /><input id="email" name="email" type="email" autoComplete="username" placeholder="you@bkgclasses.com" required maxLength={254} disabled={pending} /></div>
      <label htmlFor="password">Password</label><div className="input-wrap"><LockKeyhole size={18} /><input id="password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required maxLength={256} disabled={pending} /><button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
      <label className="checkbox-label"><input type="checkbox" name="remember" disabled={pending} /> Remember me on this device</label>
      {(error || sessionError) && <div className="form-error" role="alert">{error || sessionError}</div>}
      <button className="button primary login-submit" type="submit" disabled={pending || cooldown>0 || status === 'checking'}>{pending ? <LoaderCircle className="spin" size={18} /> : null}{pending ? 'Signing in…' : status === 'checking' ? 'Checking session…' : 'Sign in to your account'}<ArrowRight size={18} /></button>
      {cooldown>0&&<p role="status">Please wait {Math.floor(cooldown/60)}:{String(cooldown%60).padStart(2,'0')} before another attempt. No automatic sign-in retries are sent.</p>}
    </form><p className="login-help">Need access? Contact your institute's Super Admin.</p><div className="secure-note"><ShieldCheck size={17} /><span>Access is restricted to authorized staff.<br />Sessions and permissions are verified by the server.</span></div></div><footer className="login-footer">© {new Date().getFullYear()} BKG CLASSES <span>Made for better learning.</span></footer></section></main>;
}
