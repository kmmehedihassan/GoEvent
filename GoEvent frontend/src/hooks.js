import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "./api/client";

/** Runs an async loader and tracks loading / error state. */
export function useAsync(loader, deps = []) {
  const [state, setState] = useState({ loading: true, error: null, data: null });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);

  const reload = useCallback(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    run()
      .then((data) => alive && setState({ loading: false, error: null, data }))
      .catch((err) => alive && setState({ loading: false, error: errorMessage(err), data: null }));
    return () => {
      alive = false;
    };
  }, [run]);

  useEffect(() => reload(), [reload]);

  return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data })) };
}

/** Sets the browser tab title, e.g. "About · GoEvent". */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · GoEvent` : "GoEvent - Book venues for every occasion";
  }, [title]);
}
