import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCloudTracker, readLocalImport, saveCloudTracker } from '../services/cloudStore.js';

export function useCloudTracker() {
  const [tracker, setTracker] = useState(null);
  const [sync, setSync] = useState({ state: 'loading' });
  const revision = useRef(0);
  const saved = useRef(null);
  const latest = useRef(null);
  const running = useRef(false);
  const mounted = useRef(false);
  const generation = useRef(0);

  const load = useCallback(async () => {
    const request = ++generation.current;
    setSync({ state: 'loading' });
    try {
      const result = await fetchCloudTracker();
      if (!mounted.current || request !== generation.current) return;
      revision.current = result.revision;
      saved.current = JSON.stringify(result.tracker);
      latest.current = result.tracker;
      setTracker(result.tracker);
      setSync({ state: 'ready' });
    } catch (error) {
      if (mounted.current && request === generation.current) setSync({ state: 'load-error', message: error.message });
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load();
    return () => { mounted.current = false; generation.current++; };
  }, [load]);

  const flush = useCallback(async () => {
    if (running.current || !latest.current) return;
    running.current = true;
    try {
      while (mounted.current && JSON.stringify(latest.current) !== saved.current) {
        const snapshot = latest.current;
        setSync({ state: 'saving' });
        revision.current = await saveCloudTracker(snapshot, revision.current);
        saved.current = JSON.stringify(snapshot);
      }
      if (mounted.current) setSync({ state: 'ready' });
    } catch (error) {
      if (mounted.current) setSync({ state: 'save-error', message: error.message });
    } finally {
      running.current = false;
    }
  }, []);

  const update = useCallback(updater => {
    const next = typeof updater === 'function' ? updater(latest.current) : updater;
    latest.current = next;
    setTracker(next);
    flush();
  }, [flush]);

  const importLocal = async () => {
    if (running.current || revision.current !== 0) throw new Error('Import is available only before the first cloud save.');
    const local = readLocalImport();
    running.current = true;
    setSync({ state: 'importing' });
    try {
      revision.current = await saveCloudTracker(local, 0, true);
      saved.current = JSON.stringify(local);
      latest.current = local;
      setTracker(local);
      setSync({ state: 'ready' });
    } catch (error) {
      setSync({ state: 'ready' });
      throw error;
    } finally { running.current = false; }
  };
  return { tracker, update, sync, retry: sync.state === 'load-error' ? load : flush, reload: load, importLocal, canImport: revision.current === 0 };
}
