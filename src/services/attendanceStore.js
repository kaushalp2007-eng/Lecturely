const STORAGE_KEY = 'lecturely-react:v1';

export const emptyTracker = () => ({
  profile: { name: '', program: '', semester: '', threshold: 75, start: '', end: '' },
  subjects: [],
  logs: [],
  timetable: [],
});

export function loadTracker() {
  try {
    // Keep data written by the earlier local dashboard when upgrading storage keys.
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('lecturely-clean:demo');
    return saved ? { ...emptyTracker(), ...JSON.parse(saved) } : emptyTracker();
  } catch {
    return emptyTracker();
  }
}

export function saveTracker(tracker) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tracker));
}

export function downloadAttendance(tracker, type) {
  const content = type === 'json'
    ? JSON.stringify(tracker, null, 2)
    : ['Date,Subject,Code,Lectures,Status', ...tracker.logs.map(log => {
        const subject = tracker.subjects.find(item => item.id === log.subject);
        const safeName = (subject?.name || '').replaceAll('"', '""');
        return [log.date, `"${safeName}"`, subject?.code || '', log.count, log.status].join(',');
      })].join('\n');
  const blob = new Blob([content], { type: type === 'json' ? 'application/json' : 'text/csv' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `lecturely-attendance.${type === 'json' ? 'json' : 'csv'}`;
  anchor.click();
  URL.revokeObjectURL(url);
}
