import { useState } from 'react';
import { api } from '../../api';
import * as checks from '../../checks';
import useChecks from '../../useChecks';
import Field from '../Field/Field';
import './NewsLetter.scss';

const NewsLetter = () => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({});

  const { passes, watch, errorOf, hide } = useChecks({ email: checks.email(email) });

  const submit = async (e) => {
    e.preventDefault();
    setState({});
    if (!passes(e.currentTarget)) return;
    setState({ busy: true });
    try {
      const { message } = await api('/newsletter', { method: 'POST', body: { email } });
      setState({ message });
      setEmail('');
      hide();
    } catch (error) { setState({ error: error.message }); }
  };

  return (
    <section className="newsletter">
      <h2>Get offers by email</h2>
      <p>Subscribe to hear about new collections.</p>
      <form noValidate onSubmit={submit} {...watch}>
        <Field label="Your email" name="email" type="email" autoComplete="email" maxLength="120" error={errorOf('email')} value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="button" disabled={state.busy}>Subscribe</button>
      </form>
      <p role="status" className={state.error ? 'error' : 'success'}>{state.error ?? state.message}</p>
    </section>
  );
};

export default NewsLetter;
