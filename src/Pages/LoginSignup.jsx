import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import * as checks from '../checks';
import Field, { StarNote } from '../Components/Field/Field';
import { useShop } from '../Context/ShopContext';
import useChecks from '../useChecks';
import './LoginSignup.scss';

const LoginSignup = () => {
  const { user, ready, enter } = useShop();
  const [params] = useSearchParams();
  const [isNew, setIsNew] = useState(false);
  const [fields, setFields] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { passes, errorOf, hide } = useChecks({
    name: isNew ? checks.filled(fields.name, 'Please enter your name') : undefined,
    email: checks.email(fields.email),
    password: isNew ? checks.newPassword(fields.password) : checks.filled(fields.password, 'Please enter your password'),
  });

  if (!ready) return <p className="message">Loading…</p>;
  if (user) {
    const next = params.get('next') ?? '';
    const safe = /^\/(?![/\\])/.test(next) ? next : '/'; // only pages of this shop
    return <Navigate to={user.role === 'admin' ? '/admin' : safe} replace />;
  }

  const go = async (kind, body) => {
    setBusy(true);
    setError('');
    try { await enter(kind, body); } catch (err) { setError(err.message); setBusy(false); }
  };
  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (passes(e.currentTarget)) go(isNew ? 'register' : 'login', fields);
  };
  const input = (name, label, props) => <Field name={name} label={label} error={errorOf(name)} value={fields[name]} onChange={(e) => setFields({ ...fields, [name]: e.target.value })} {...props} />;

  return (
    <div className="loginsignup">
      <div className="loginsignup-box">
        <h1>{isNew ? 'Sign up' : 'Log in'}</h1>
        <form className="form" noValidate onSubmit={submit}>
          <StarNote />
          {isNew && input('name', 'Your name', { autoComplete: 'name', maxLength: 60 })}
          {input('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 120 })}
          {input('password', 'Password', { type: 'password', autoComplete: isNew ? 'new-password' : 'current-password', maxLength: isNew ? 72 : undefined })}
          {isNew && <p className="quiet">Use at least 8 characters. This is a portfolio project, so please choose a password you use nowhere else.</p>}
          <p role="alert" className="error">{error}</p>
          <button className="button" disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
        </form>
        <p>
          {isNew ? 'Already have an account? ' : 'New here? '}
          <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); hide(); }}>{isNew ? 'Log in' : 'Create an account'}</button>
        </p>
        <div className="loginsignup-demo">
          <h2>Just looking around?</h2>
          <p>Try the shop without an account.</p>
          <button type="button" className="button outline" disabled={busy} onClick={() => go('demo', { role: 'customer' })}>Demo as shopper</button>
          <button type="button" className="button outline" disabled={busy} onClick={() => go('demo', { role: 'admin' })}>Demo as admin</button>
        </div>
      </div>
    </div>
  );
};

export default LoginSignup;
