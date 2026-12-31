import { useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Error messages for a form. `problems` holds a message (or nothing) for each field, worked out from what is typed now.
 * They appear after the first try to send the form, or once a field was typed in and is empty or left unfinished.
 * While someone is typing in a field, its message is hidden. Put `watch` on the form, and give each field a name.
 */
const useChecks = (problems) => {
  const [sent, setSent] = useState(false);
  const [touched, setTouched] = useState({});
  const [typing, setTyping] = useState(null);

  const watch = {
    onInput: ({ target }) => {
      if (!(target.name in problems)) return;
      setTouched((all) => ({ ...all, [target.name]: true }));
      setTyping(target.value.trim() ? target.name : null);
    },
    // The short wait keeps the page still while a button is being clicked.
    onBlur: ({ target }) => setTimeout(() => setTyping((name) => (name === target.name ? null : name)), 250),
  };
  /** Call when the form is sent. If something is wrong, it shows every message and goes to the first field. */
  const passes = (form) => {
    if (!Object.values(problems).some(Boolean)) return true;
    flushSync(() => { setSent(true); setTyping(null); });
    form.querySelector('.invalid')?.focus();
    return false;
  };
  const hide = () => { setSent(false); setTouched({}); setTyping(null); };
  return { passes, watch, hide, errorOf: (name) => ((sent || touched[name]) && typing !== name ? problems[name] : undefined) };
};

export default useChecks;
