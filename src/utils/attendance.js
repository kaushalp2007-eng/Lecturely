export const dateKey = date => new Date(date).toISOString().slice(0, 10);
export const monthKey = date => date.slice(0, 7);
export const formatMonth = key => new Date(`${key}-02`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
export const formatDate = key => new Date(`${key}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
export const formatPercent = value => `${Number(value || 0).toFixed(2)}%`;
export const statusClass = (percent, threshold) => percent >= threshold ? 'good' : percent >= threshold - 5 ? 'warn' : 'bad';

export function getAttendance(logs, subjectId = null, month = null) {
  const included = logs.filter(log => log.status !== 'canceled' && (!subjectId || log.subject === subjectId) && (!month || monthKey(log.date) === month));
  const conducted = included.reduce((sum, log) => sum + Number(log.count), 0);
  const attended = included.filter(log => log.status === 'present').reduce((sum, log) => sum + Number(log.count), 0);
  return { conducted, attended, percent: conducted ? attended / conducted * 100 : 0 };
}

export function getActiveMonths(logs) {
  return [...new Set(logs.filter(log => log.status !== 'canceled').map(log => monthKey(log.date)))].sort();
}

export function getMonthlyAverage(logs, months = getActiveMonths(logs)) {
  return months.length ? months.reduce((sum, month) => sum + getAttendance(logs, null, month).percent, 0) / months.length : 0;
}

export function getAttendanceInsight({ attended, conducted }, threshold) {
  if (!conducted) return 'No lectures logged yet.';
  if (attended / conducted * 100 >= threshold) {
    const canMiss = Math.max(0, Math.floor((attended - threshold * conducted / 100) / (threshold / 100)));
    return canMiss ? `You can miss ${canMiss} lecture${canMiss === 1 ? '' : 's'} safely.` : 'You are at the threshold. Keep attending.';
  }
  const need = Math.max(0, Math.ceil((threshold * conducted / 100 - attended) / (1 - threshold / 100)));
  return `Attend next ${need} lecture${need === 1 ? '' : 's'} to reach ${threshold}%.`;
}
