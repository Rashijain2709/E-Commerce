import { useState } from 'react';
import { api } from '../../api';
import './NewsLetter.scss';

const NewsLetter = () => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true });
    try {
      const { message } = await api('/newsletter', { method: 'POST', body: { email } });
      setState({ message });
      setEmail('');
    } catch (error) { setState({ error: error.message }); }
  };

  return (
    <section className="newsletter">
      <h2>Get offers by email</h2>
      <p>Subscribe to hear about new collections.</p>
      <form onSubmit={submit}>
        <input type="email" required aria-label="Your email" placeholder="Your email" maxLength="120" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="button" disabled={state.busy}>Subscribe</button>
      </form>
      <p role="status" className={state.error ? 'error' : 'success'}>{state.error ?? state.message}</p>
    </section>
  );
};

export default NewsLetter;
