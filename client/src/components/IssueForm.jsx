import { useState } from 'react';
import Field from './Field.jsx';
import { CATEGORIES, SEVERITIES } from '../utils/format.js';

const empty = { title: '', description: '', category: 'flood', severity: 'medium', address: '', city: 'Chennai', lat: '', lng: '' };

const fromIssue = (i) =>
  i
    ? { title: i.title, description: i.description, category: i.category, severity: i.severity, address: i.location.address, city: i.location.city, lat: i.location.lat ?? '', lng: i.location.lng ?? '' }
    : empty;

// Client-side validation mirrors the server rules so users get instant feedback.
export function validate(v) {
  const e = {};
  if (v.title.trim().length < 5 || v.title.trim().length > 100) e.title = 'Title must be 5-100 characters';
  if (v.description.trim().length < 10 || v.description.trim().length > 1000) e.description = 'Description must be 10-1000 characters';
  if (v.address.trim().length < 3) e.address = 'Enter the street or landmark';
  if (v.city.trim().length < 2) e.city = 'Enter the city';
  if (v.lat !== '' && (Number.isNaN(+v.lat) || +v.lat < -90 || +v.lat > 90)) e['location.lat'] = 'Latitude must be between -90 and 90';
  if (v.lng !== '' && (Number.isNaN(+v.lng) || +v.lng < -180 || +v.lng > 180)) e['location.lng'] = 'Longitude must be between -180 and 180';
  if ((v.lat === '') !== (v.lng === '')) e['location.lng'] = 'Provide both latitude and longitude, or neither';
  return e;
}

export default function IssueForm({ initial, onSubmit, submitLabel, serverErrors = {}, busy }) {
  const [values, setValues] = useState(fromIssue(initial));
  const [errors, setErrors] = useState({});
  const [geoMsg, setGeoMsg] = useState('');
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const err = (k) => errors[k] || serverErrors[k];

  const locate = () => {
    if (!navigator.geolocation) return setGeoMsg('Location is not supported in this browser');
    setGeoMsg('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setValues((v) => ({ ...v, lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) }));
        setGeoMsg('Location added');
      },
      () => setGeoMsg('Could not get your location. You can enter coordinates manually.')
    );
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const location = { address: values.address.trim(), city: values.city.trim() };
    if (values.lat !== '') {
      location.lat = Number(values.lat);
      location.lng = Number(values.lng);
    }
    onSubmit({ title: values.title.trim(), description: values.description.trim(), category: values.category, severity: values.severity, location });
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <Field label="Title" error={err('title')}>
        <input value={values.title} onChange={set('title')} maxLength={100} placeholder="e.g. Flooded road near bus stand" />
      </Field>
      <Field label="What is happening?" error={err('description')} hint={`${values.description.length}/1000`}>
        <textarea rows={4} value={values.description} onChange={set('description')} maxLength={1000} />
      </Field>
      <div className="grid-2">
        <Field label="Category" error={err('category')}>
          <select value={values.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="How serious is it?" error={err('severity')}>
          <select value={values.severity} onChange={set('severity')}>
            {SEVERITIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid-2">
        <Field label="Street or landmark" error={err('location.address') || err('address')}>
          <input value={values.address} onChange={set('address')} />
        </Field>
        <Field label="City" error={err('location.city') || err('city')}>
          <input value={values.city} onChange={set('city')} />
        </Field>
      </div>
      <div className="grid-2">
        <Field label="Latitude (optional)" error={err('location.lat')}>
          <input value={values.lat} onChange={set('lat')} inputMode="decimal" />
        </Field>
        <Field label="Longitude (optional)" error={err('location.lng')}>
          <input value={values.lng} onChange={set('lng')} inputMode="decimal" />
        </Field>
      </div>
      <div className="row">
        <button type="button" className="btn btn-ghost" onClick={locate}>Use my location</button>
        {geoMsg && <span className="muted">{geoMsg}</span>}
      </div>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
