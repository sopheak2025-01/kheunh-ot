import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Run an async loader on mount (and whenever `deps` change).
 * Returns { data, loading, error, reload, setData }. Results from stale calls are ignored.
 */
export function useLoader(loader, deps = [], initialData = null) {
  const [state, setState] = useState({ data: initialData, loading: true, error: null });
  const callId = useRef(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async () => {
    const id = ++callId.current;
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const data = await loaderRef.current();
      if (id === callId.current) setState({ data, loading: false, error: null });
    } catch (error) {
      console.error(error);
      if (id === callId.current) setState(s => ({ ...s, loading: false, error }));
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, deps);

  const setData = useCallback((updater) => {
    setState(s => ({ ...s, data: typeof updater === "function" ? updater(s.data) : updater }));
  }, []);

  return { ...state, reload, setData };
}
