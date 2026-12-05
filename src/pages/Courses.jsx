import { useEffect, useState } from 'react';
import { api, apiMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const empty = { name: '', description: '', duration: '', eligibility: '', fees: 0, active: false };
export default function Courses() {
  const { user } = useAuth();
  const allowed = ['super_admin', 'admin'].includes(user?.role);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function load() {
    setLoading(true); setError('');
    try { const { data } = await api.get('/admin/courses'); setItems(data.data.items); }
    catch (err) { setError(apiMessage(err, 'Courses')); }
    finally { setLoading(false); }
  }
  useEffect(() => { if (allowed) load(); else setLoading(false); }, [allowed]);
  function edit(course) {
    setEditing(course._id);
    setForm(Object.fromEntries(Object.entries(empty).map(([key, fallback]) => [key, course[key] ?? fallback])));
    setNotice('');
  }
  async function save(event) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      if (editing) await api.patch('/admin/courses/' + editing, form);
      else await api.post('/admin/courses', form);
      setEditing(null); setForm(empty);
      setNotice('Course saved. Published courses appear on the website when the Courses page is opened or refreshed.');
      await load();
    } catch (err) { setError(err.response?.status === 400 ? 'Check the course details and try again.' : apiMessage(err, 'Save course')); }
    finally { setSaving(false); }
  }
  if (!allowed) return <p role="alert">You do not have permission to manage courses.</p>;
  return <div className="course-management">
    <div className="page-heading"><div><span className="eyebrow">ACADEMIC MANAGEMENT</span><h1>Courses</h1><p className="muted">Manage the courses shown on your public website.</p></div><button className="button outline" disabled={saving || loading} onClick={load}>Refresh</button></div>
    {error && <p role="alert" className="error-banner">{error}</p>}
    {notice && <p role="status" className="course-notice">{notice}</p>}
    <div className="course-management-grid">
      <form className="panel course-editor" onSubmit={save}>
        <h2>{editing ? 'Edit course' : 'Add course'}</h2>
        <fieldset disabled={saving}>
          <label>Course name<input required maxLength={180} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Description<textarea maxLength={5000} rows={5} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
          <label>Duration<input maxLength={120} value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} /></label>
          <label>Eligibility<input maxLength={2000} value={form.eligibility} onChange={e => setForm({ ...form, eligibility: e.target.value })} /></label>
          <label>Fees (INR)<input required type="number" min="0" max="100000000" step="0.01" value={form.fees} onChange={e => setForm({ ...form, fees: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
          <label className="course-checkbox"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} /> Publish on website</label>
          <div className="dialog-actions"><button type="button" className="button outline" onClick={() => { setEditing(null); setForm(empty); }}>Clear</button><button className="button primary" type="submit">{saving ? 'Saving...' : 'Save course'}</button></div>
        </fieldset>
      </form>
      <section className="panel course-list" aria-label="Saved courses" aria-busy={loading}>
        <h2>Saved courses</h2>
        {loading ? <p role="status">Loading courses...</p> : !items.length ? <p>No courses yet. Add your first course using the form.</p> : items.map(course => <article key={course._id}>
          <div><h3>{course.name}</h3><p>{course.active ? 'Published on website' : 'Hidden from website'}</p><p>{course.duration || 'Duration not set'} · INR {course.fees.toLocaleString('en-IN')}</p></div>
          <button className="button outline" disabled={saving} onClick={() => edit(course)}>Edit<span className="sr-only"> {course.name}</span></button>
        </article>)}
      </section>
    </div>
  </div>;
}
