import { useState } from 'react';

const tips = [
  ['🌊', 'Floods', 'Move to higher ground early. Never walk or drive through moving water, and switch off the mains if water is entering your home.'],
  ['🌀', 'Cyclones and heavy rain', 'Keep a charged phone, torch and drinking water ready. Stay indoors away from windows and follow official updates.'],
  ['🔥', 'Fire', 'Leave immediately, stay low under smoke and do not use lifts. Call the fire service once you are outside.'],
  ['🌳', 'Fallen trees and wires', 'Keep at least 10 metres from fallen power lines and report them right away through CivicConnect.'],
];

const amounts = [100, 250, 500, 1000];
const skills = ['First aid', 'Food and water distribution', 'Rescue support', 'Driving / transport', 'Data entry / coordination'];

function VolunteerForm() {
  const [v, setV] = useState({ name: '', phone: '', area: '', skill: skills[0] });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const found = {};
    if (v.name.trim().length < 2) found.name = 'Enter your name';
    if (!/^[0-9+\s-]{10,14}$/.test(v.phone.trim())) found.phone = 'Enter a valid phone number';
    if (!v.area.trim()) found.area = 'Enter your area or city';
    setErrors(found);
    if (!Object.keys(found).length) setDone(true);
  };

  if (done) {
    return (
      <div className="success" role="status">
        <strong>Thank you, {v.name.split(' ')[0]}!</strong> Your interest in helping with <em>{v.skill.toLowerCase()}</em> in {v.area} is noted.
        <p className="muted">Demo mode: this form is not sent anywhere yet.</p>
        <button className="btn btn-outline-dark btn-sm" onClick={() => { setDone(false); setV({ name: '', phone: '', area: '', skill: skills[0] }); }}>Add another volunteer</button>
      </div>
    );
  }
  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="grid-2">
        <label className={`field ${errors.name ? 'has-error' : ''}`}>Full name<input value={v.name} onChange={set('name')} />{errors.name && <span className="error">{errors.name}</span>}</label>
        <label className={`field ${errors.phone ? 'has-error' : ''}`}>Phone<input value={v.phone} onChange={set('phone')} inputMode="tel" />{errors.phone && <span className="error">{errors.phone}</span>}</label>
        <label className={`field ${errors.area ? 'has-error' : ''}`}>Area / city<input value={v.area} onChange={set('area')} />{errors.area && <span className="error">{errors.area}</span>}</label>
        <label className="field">How can you help?
          <select value={v.skill} onChange={set('skill')}>{skills.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
      </div>
      <button className="btn btn-primary">Sign up as volunteer</button>
    </form>
  );
}

function DonateBox() {
  const [amount, setAmount] = useState(250);
  const [custom, setCustom] = useState('');
  const [done, setDone] = useState(false);
  const value = custom ? Number(custom) : amount;
  const valid = Number.isFinite(value) && value >= 10;

  if (done) {
    return (
      <div className="success" role="status">
        <strong>Thank you for caring!</strong> A contribution of ₹{value} would feed about {Math.max(1, Math.round(value / 50))} people for a day.
        <p className="muted">Demo mode: no payment was made.</p>
        <button className="btn btn-outline-dark btn-sm" onClick={() => setDone(false)}>Back</button>
      </div>
    );
  }
  return (
    <div className="form">
      <div className="chips" role="group" aria-label="Donation amount">
        {amounts.map((a) => (
          <button key={a} type="button" className={`chip ${!custom && amount === a ? 'on' : ''}`} onClick={() => { setAmount(a); setCustom(''); }}>₹{a}</button>
        ))}
      </div>
      <label className="field">Or enter your own amount (₹)
        <input type="number" min="10" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. 750" />
      </label>
      <button className="btn btn-donate" disabled={!valid} onClick={() => setDone(true)}>Donate ₹{valid ? value : '—'}</button>
    </div>
  );
}

export default function Resources() {
  return (
    <section className="page narrow">
      <h1>Resources</h1>

      <h2 id="safety">Safety tips</h2>
      {tips.map(([icon, t, d]) => (
        <article key={t} className="card tip"><span className="tip-icon" aria-hidden="true">{icon}</span><div><h3>{t}</h3><p>{d}</p></div></article>
      ))}

      <h2 id="volunteer">Volunteer</h2>
      <article className="card accent-blue">
        <p>Give a few hours to relief work in your area. Tell us where you are and what you can do.</p>
        <VolunteerForm />
      </article>

      <h2 id="donate">Donate</h2>
      <article className="card accent-saffron">
        <p>Every contribution goes towards food, drinking water and medical supplies for affected families.</p>
        <DonateBox />
      </article>

      <h2 id="emergency">Emergency numbers (India)</h2>
      <article className="card accent-red"><p>National emergency: <strong>112</strong> · Fire: <strong>101</strong> · Ambulance: <strong>108</strong> · Disaster management: <strong>1070</strong></p></article>
    </section>
  );
}
