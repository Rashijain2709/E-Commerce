import { useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Error messages for a form. `problems` holds a message (or nothing) for each field, worked out from what is typed now.
 * They appear after the first try to send the form, and each one goes away as soon as its field is right.
 */
const useChecks = (problems) => {
  const [shown, setShown] = useState(false);
  /** Call when the form is sent. If something is wrong, it shows every message and goes to the first field. */
  const passes = (form) => {
    if (!Object.values(problems).some(Boolean)) return true;
    flushSync(() => setShown(true));
    form.querySelector('.invalid')?.focus();
    return false;
  };
  return { passes, errorOf: (name) => (shown ? problems[name] : undefined), hide: () => setShown(false) };
};

export default useChecks;
