import { supabase } from './supabase.js';
import { emptyTracker } from './attendanceStore.js';

export async function fetchCloudTracker() {
  const { data, error } = await supabase.rpc('lecturely_get_tracker');
  if (error) throw error;
  return data ? { tracker: data.tracker, revision: data.revision } : { tracker: emptyTracker(), revision: 0 };
}

export async function saveCloudTracker(tracker, revision, importing = false) {
  const { data, error } = await supabase.rpc('lecturely_save_tracker', {
    p_tracker: tracker, p_revision: revision, p_import: importing,
  });
  if (error) throw error;
  return data;
}

export function readLocalImport() {
  const raw = localStorage.getItem('lecturely-react:v1') || localStorage.getItem('lecturely-clean:demo');
  if (!raw) throw new Error('No local tracker was found in this browser.');
  let tracker;
  try { tracker = JSON.parse(raw); } catch { throw new Error('The local tracker is not valid JSON.'); }
  if (!tracker || typeof tracker !== 'object') throw new Error('The local tracker is invalid.');
  const { profile, subjects, logs, timetable } = tracker;
  const valid = profile && Number.isFinite(Number(profile.threshold)) && Number(profile.threshold) >= 1 && Number(profile.threshold) <= 100
    && Array.isArray(subjects) && Array.isArray(logs) && Array.isArray(timetable)
    && subjects.every(s => typeof s.id === 'string' && s.id && typeof s.name === 'string' && s.name.trim())
    && new Set(subjects.map(s => s.id)).size === subjects.length
    && new Set(logs.map(l => l.id)).size === logs.length
    && logs.every(l => typeof l.id === 'string' && l.id && subjects.some(s => s.id === l.subject)
      && /^\d{4}-\d{2}-\d{2}$/.test(l.date) && !Number.isNaN(Date.parse(l.date))
      && Number.isInteger(Number(l.count)) && Number(l.count) > 0 && Number(l.count) <= 20
      && ['present', 'absent', 'canceled'].includes(l.status))
    && timetable.every(t => subjects.some(s => s.id === t.subject) && Number.isInteger(Number(t.day))
      && Number(t.day) >= 0 && Number(t.day) <= 6 && /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time));
  if (!valid) throw new Error('Local data is invalid or references missing subjects. Export and correct it before importing.');
  return tracker;
}
