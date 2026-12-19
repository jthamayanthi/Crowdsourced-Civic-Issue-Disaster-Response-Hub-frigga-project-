import { useEffect, useState, useCallback } from 'react';
import { issueApi, parseError } from '../services/api';

// Loads a filtered, paginated list of issues. `params` should be a stable object (memoised by the caller).
export default function useIssues(params) {
  const [state, setState] = useState({ data: [], pagination: null, loading: true, error: '' });
  const key = JSON.stringify(params);

  const load = useCallback(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    issueApi
      .list(JSON.parse(key))
      .then((res) => !cancelled && setState({ data: res.data, pagination: res.pagination, loading: false, error: '' }))
      .catch((err) => !cancelled && setState((s) => ({ ...s, loading: false, error: parseError(err).message })));
    return () => {
      cancelled = true;
    };
  }, [key]);

  useEffect(() => load(), [load]);

  const replaceItem = (updated) =>
    setState((s) => ({ ...s, data: s.data.map((i) => (i._id === updated._id ? updated : i)) }));

  return { ...state, reload: load, replaceItem };
}
