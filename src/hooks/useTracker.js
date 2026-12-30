import { useCallback, useEffect, useState } from 'react';
import { loadTracker, saveTracker } from '../services/attendanceStore.js';

export function useTracker() {
  const [tracker, setTracker] = useState(loadTracker);
  useEffect(() => saveTracker(tracker), [tracker]);
  const update = useCallback(updater => setTracker(current => typeof updater === 'function' ? updater(current) : updater), []);
  return [tracker, update];
}
