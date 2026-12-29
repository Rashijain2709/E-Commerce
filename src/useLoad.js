import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

/** Loads data for a page, and drops an old answer when the path changes. */
const useLoad = (path) => {
  const [state, setState] = useState({ path: null, data: null, error: null });
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    const stop = new AbortController();
    api(path, { signal: stop.signal })
      .then((data) => setState({ path, data, error: null }))
      .catch((error) => { if (error.name !== 'AbortError') setState({ path, data: null, error }); });
    return () => stop.abort();
  }, [path, round]);

  const fresh = state.path === path;
  const reload = useCallback(() => setRound((r) => r + 1), []);
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, loading: !fresh, reload };
};

export default useLoad;
