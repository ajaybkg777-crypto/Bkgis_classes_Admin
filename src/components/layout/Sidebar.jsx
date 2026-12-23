import { useEffect, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, CalendarDays, GraduationCap, ClipboardList, FileQuestion, Files, UserCheck, MonitorCheck, ChartNoAxesCombined, Trophy, Wallet, Receipt, BadgePercent, Globe, Info, Images, Megaphone, MessageSquare, Bell, Settings, ShieldCheck, History, X, LockKeyhole } from 'lucide-react';
import Brand from '../common/Brand';
import { useAuth } from '../../context/AuthContext';
const groups = [
  ['BKG Talent Search Exam Management', [['Talent Search Exam', Trophy],['School Management',GraduationCap]]],
  ['Academic management', [['Students', Users], ['Courses', BookOpen], ['Batches', CalendarDays], ['Teachers', GraduationCap], ['Admissions', ClipboardList]]],
  ['Examination', [['Entrance Exams', ClipboardList], ['Exam Registrations', UserCheck], ['Exam Attempts & Marks', MonitorCheck]]],
  ['Finance', [['Payments', Wallet]]],
  ['Website management', [['Homepage', Globe], ['Testimonials', MessageSquare], ['About Us', Info], ['Faculty', GraduationCap], ['Results & Toppers', Trophy], ['Contact Details', MessageSquare], ['Navigation & Logo', Settings], ['Footer & Social Links', Globe], ['Gallery', Images], ['Enquiry Form', MessageSquare]]],
  ['Communication', [['Announcements & Notifications', Bell], ['Website Enquiries', MessageSquare]]],
  ['System', [['Admin Users', Users], ['Activity Logs', History]]],
];
const targets = { 'School Management':'/schools', 'Talent Search Exam':'/talent', Students: '/manage/students', Courses: '/courses', Batches: '/manage/batches', Teachers: '/manage/teachers', Admissions: '/manage/admissions', 'Entrance Exams':'/manage/exams', 'Exam Registrations':'/manage/registrations', 'Exam Attempts & Marks':'/manage/attempts', Payments:'/manage/payments', Homepage:'/website/Homepage', Testimonials:'/website/Homepage?find=testimonials', 'About Us':'/website/AboutUs', Faculty:'/website/Faculty', 'Results & Toppers':'/website/Results', 'Contact Details':'/website/ContactUs', 'Navigation & Logo':'/website/Navbar', 'Footer & Social Links':'/website/Footer',Gallery:'/website/Gallery', 'Enquiry Form':'/website/Enquiry', 'Announcements & Notifications':'/manage/notifications', 'Website Enquiries':'/manage/enquiries', 'Admin Users':'/staff', 'Activity Logs':'/activity' };
export default function Sidebar({ open, onClose, preview }) {
  const { user } = useAuth();
  const canManageCourses = !preview && ['super_admin', 'admin'].includes(user?.role);
  const allowedNames = canManageCourses ? null : user?.role === 'examination_manager' ? ['Talent Search Exam','Entrance Exams','Exam Registrations','Exam Attempts & Marks'] : ['Students','Batches','Admissions','Website Enquiries'];
  const visibleGroups = groups.map(([title, items]) => [title, items.filter(([name]) => (preview || !allowedNames || allowedNames.includes(name)) && (preview || user?.role === 'super_admin' || !['Admin Users','Activity Logs'].includes(name)))]).filter(([,items])=>items.length);
  const panel = useRef(null);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 900px)').matches);
  useEffect(() => { const media = window.matchMedia('(max-width: 900px)'); const update = () => setMobile(media.matches); media.addEventListener('change', update); return () => media.removeEventListener('change', update); }, []);
  useEffect(() => {
    if (!open || !mobile) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => [...panel.current.querySelectorAll('a[href], button:not(:disabled)')];
    panel.current.querySelector('.mobile-close').focus();
    const trap = event => {
      if (event.key !== 'Tab') return;
      const items = focusable(); const first = items[0]; const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', trap);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', trap); previous?.focus(); };
  }, [open, mobile]);
  return <><button className={'sidebar-backdrop ' + (open ? 'visible' : '')} aria-label="Close navigation" onClick={onClose} tabIndex={open ? 0 : -1} /><aside ref={panel} className={'sidebar ' + (open ? 'is-open' : '')} inert={mobile && !open ? true : undefined}><div className="sidebar-brand"><Link to={preview ? '/preview' : '/'} onClick={onClose}><Brand /></Link><button className="mobile-close icon-button" aria-label="Close navigation" onClick={onClose}><X size={20} /></button></div><span className="workspace-label">INSTITUTE WORKSPACE</span><nav aria-label="Admin navigation"><NavLink end to={preview ? '/preview' : '/'} onClick={onClose} className="nav-link"><LayoutDashboard size={19} />Dashboard<span className="nav-dot" /></NavLink>{visibleGroups.map(([title, items]) => <section className="nav-group" key={title}><h2>{title}</h2>{items.map(([name, Icon]) => !preview && targets[name] ? <NavLink key={name} to={targets[name]} onClick={onClose} className="nav-link"><Icon size={18} /><span>{name}</span></NavLink> : <span key={name} className="nav-link unavailable" aria-disabled="true" title="Scheduled for a later phase; backend API required"><Icon size={18} /><span>{name}</span><LockKeyhole size={12} className="nav-lock" /></span>)}</section>)}</nav><div className="sidebar-bottom"><span className="status-dot" /><span>Connected institute workspace</span></div></aside></>;
}
