import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../services/api';
/**
 * Hook standar untuk semua halaman yang memuat data:
 * menyediakan state loading / error / data + reload + setData.
 */
export function useAsync(loader, deps, options = {}) {
    const { enabled = true } = options;
    const [state, setState] = useState({
        data: null,
        loading: enabled,
        error: null,
    });
    const [nonce, setNonce] = useState(0);
    const requestId = useRef(0);
    useEffect(() => {
        if (!enabled) {
            setState({ data: null, loading: false, error: null });
            return;
        }
        const id = ++requestId.current;
        setState((prev) => ({ ...prev, loading: true, error: null }));
        loader()
            .then((data) => {
            if (id !== requestId.current)
                return;
            setState({ data, loading: false, error: null });
        })
            .catch((error) => {
            if (id !== requestId.current)
                return;
            setState({ data: null, loading: false, error: getErrorMessage(error) });
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, nonce, enabled]);
    const reload = useCallback(() => setNonce((n) => n + 1), []);
    const setData = useCallback((updater) => {
        setState((prev) => ({
            ...prev,
            data: typeof updater === 'function'
                ? updater(prev.data)
                : updater,
        }));
    }, []);
    return { ...state, reload, setData };
}
export function useDebouncedValue(value, delayMs = 350) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), delayMs);
        return () => window.clearTimeout(timer);
    }, [value, delayMs]);
    return debounced;
}
