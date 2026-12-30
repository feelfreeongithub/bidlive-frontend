import { useEffect, useState } from "react";

// Runs `fetcher` whenever `key` changes.
// Keeps the previous data visible while the next request loads.
export default function useApi(fetcher, key) {
  const [version, setVersion] = useState(0);
  const requestKey = `${key}#${version}`;
  const [state, setState] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let ignore = false;

    fetcher()
      .then((data) => {
        if (!ignore) setState({ key: requestKey, data, error: null });
      })
      .catch((err) => {
        if (!ignore)
          setState({ key: requestKey, data: null, error: err.message });
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  return {
    data: state.data,
    loading: state.key !== requestKey,
    error: state.key === requestKey ? state.error : null,
    reload: () => setVersion((v) => v + 1),
  };
}
