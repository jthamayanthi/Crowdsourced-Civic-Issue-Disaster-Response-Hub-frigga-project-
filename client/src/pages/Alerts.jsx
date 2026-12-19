import { useEffect, useState } from 'react';
import { alertApi, parseError } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';
import Field from '../components/Field.jsx';
import { timeAgo } from '../utils/format.js';
import demoAlerts from '../data/demoAlerts.js';

const blank = { title: '', message: '', region: '', severity: 'warning' };

export default function Alerts() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(blank);
  const [fieldErrors, setFieldErrors] = useState({});
  const showingDemo = !loading && alerts.length === 0;
  const shown = showingDemo ? demoAlerts : alerts;

  const load = () =>
    alertApi.list(isAdmin ? { all: 'true' } : undefined)
      .then(setAlerts)
      .catch((e) => setError(parseError(e).message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [isAdmin]);

  const create = async (e) => {
    e.preventDefault();
    setError(''); setFieldErrors({});
    try {
      await alertApi.create(form);
      setForm(blank);
      load();
    } catch (err) {
      const p = parseError(err);
      setError(p.message); setFieldErrors(p.fields);
    }
  };

  const toggle = (a) => alertApi.update(a._id, { active: !a.active }).then(load).catch((e) => setError(parseError(e).message));
  const remove = (a) => window.confirm('Delete this alert?') && alertApi.remove(a._id).then(load).catch((e) => setError(parseError(e).message));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <section className="page narrow">
      <h1>Disaster alerts</h1>
      {error && <p className="error banner" role="alert">{error}</p>}
      {loading && <p className="state">Loading alerts…</p>}
      {showingDemo && (
        <p className="demo-note">These are <strong>demo alerts</strong> so you can see how warnings look. Live alerts appear here as soon as a responder publishes one.</p>
      )}

      {shown.map((a) => (
        <article key={a._id} className={`alert-box sev-${a.severity} ${a.active ? '' : 'inactive'}`}>
          <div className="card-head">
            <h2>{a.title}</h2>
            <span className={a.demo ? 'live demo' : 'live'}>{a.demo ? 'Demo' : a.active ? '● Live' : 'Inactive'}</span>
          </div>
          <p>{a.message}</p>
          <p className="muted">{a.region} · {timeAgo(a.createdAt)}</p>
          {isAdmin && !a.demo && (
            <div className="row">
              <button className="btn btn-outline-dark btn-sm" onClick={() => toggle(a)}>{a.active ? 'Deactivate' : 'Reactivate'}</button>
              <button className="btn btn-danger btn-sm" onClick={() => remove(a)}>Delete</button>
            </div>
          )}
        </article>
      ))}

      {isAdmin && (
        <form className="card form" onSubmit={create}>
          <h2>Issue a new alert</h2>
          <Field label="Title" error={fieldErrors.title}><input value={form.title} onChange={set('title')} /></Field>
          <Field label="Message" error={fieldErrors.message}><textarea rows={3} value={form.message} onChange={set('message')} /></Field>
          <div className="grid-2">
            <Field label="Region" error={fieldErrors.region}><input value={form.region} onChange={set('region')} /></Field>
            <Field label="Severity" error={fieldErrors.severity}>
              <select value={form.severity} onChange={set('severity')}>
                <option value="info">Info</option><option value="warning">Warning</option><option value="critical">Critical</option>
              </select>
            </Field>
          </div>
          <button className="btn btn-primary">Publish alert</button>
        </form>
      )}
    </section>
  );
}
