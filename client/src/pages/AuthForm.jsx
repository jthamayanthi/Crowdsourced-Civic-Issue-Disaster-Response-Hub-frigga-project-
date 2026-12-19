import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { parseError } from '../services/api.js';
import Field from '../components/Field.jsx';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const check = () => {
    const e = {};
    if (isRegister && values.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(values.email)) e.email = 'Enter a valid email address';
    if (isRegister) {
      if (values.password.length < 8) e.password = 'Password must be at least 8 characters';
      else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) e.password = 'Password needs a letter and a number';
    } else if (!values.password) e.password = 'Password is required';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = check();
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await (isRegister ? register(values) : login({ email: values.email, password: values.password }));
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      const p = parseError(err);
      setError(p.message);
      setErrors(p.fields);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="page narrow">
      <form className="card form auth" onSubmit={submit} noValidate>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        {error && <p className="error banner" role="alert">{error}</p>}
        {isRegister && <Field label="Full name" error={errors.name}><input value={values.name} onChange={set('name')} autoComplete="name" /></Field>}
        <Field label="Email" error={errors.email}><input type="email" value={values.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Password" error={errors.password} hint={isRegister ? 'At least 8 characters, with a letter and a number' : undefined}>
          <input type="password" value={values.password} onChange={set('password')} autoComplete={isRegister ? 'new-password' : 'current-password'} />
        </Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}</button>
        <p className="muted">
          {isRegister ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}
        </p>
      </form>
    </section>
  );
}
