import { useEffect, useRef, useState } from 'react';
import AppLayout from './layouts/AppLayout.jsx';
import Modal from './components/attendance/Modal.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import SubjectsPage from './pages/SubjectsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { useCloudTracker } from './hooks/useCloudTracker.js';
import { downloadAttendance } from './services/attendanceStore.js';
import { dateKey } from './utils/attendance.js';

const field = (label, name, value, props = {}, wide = false) => <div className={`field${wide ? ' wide' : ''}`} key={name}><label>{label}</label><input name={name} defaultValue={value ?? ''} {...props} /></div>;
const selectField = (label, name, options, value, wide = false) => <div className={`field${wide ? ' wide' : ''}`} key={name}><label>{label}</label><select name={name} defaultValue={value}>{options.map(([optionValue, text]) => <option value={optionValue} key={optionValue}>{text}</option>)}</select></div>;

export default function App({ user, onLogout, onUpdateName }) {
  const { tracker, update, sync, retry, importLocal, canImport, reload } = useCloudTracker();
  const [view, setView] = useState('dashboard');
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const [light, setLight] = useState(() => localStorage.getItem('lecturelyTheme') === 'light');
  const notify = (message, undo = null) => {
    window.clearTimeout(toastTimer.current);
    setToast({ message, undo });
    toastTimer.current = window.setTimeout(() => setToast(null), undo ? 6500 : 2600);
  };
  const addLog = (subject, status, date = dateKey(new Date()), count = 1) => update(current => ({ ...current, logs: [...current.logs, { id: `l${Date.now()}-${Math.random().toString(16).slice(2)}`, date, subject, count: Number(count), status }] }));

  useEffect(() => {
    const csv = () => downloadAttendance(tracker, 'csv');
    const json = () => downloadAttendance(tracker, 'json');
    window.addEventListener('attendance:export', csv);
    window.addEventListener('attendance:csv', csv);
    window.addEventListener('attendance:json', json);
    return () => { window.removeEventListener('attendance:export', csv); window.removeEventListener('attendance:csv', csv); window.removeEventListener('attendance:json', json); };
  }, [tracker]);

  function submitDialog(values) {
    if (dialog.type === 'log') {
      const log = { id: dialog.data?.id || `l${Date.now()}-${Math.random().toString(16).slice(2)}`, date: values.date, subject: values.subject, count: Number(values.count), status: values.status };
      const duplicate = tracker.logs.some(item => item.id !== log.id && item.date === log.date && item.subject === log.subject && Number(item.count) === log.count && item.status === log.status);
      if (duplicate && !window.confirm('An identical attendance entry already exists for this date. Save another one anyway?')) return;
      update(current => ({ ...current, logs: dialog.data ? current.logs.map(item => item.id === log.id ? log : item) : [...current.logs, log] }));
      notify(dialog.data ? 'Attendance entry updated.' : 'Attendance entry saved.');
    } else if (dialog.type === 'subject') {
      const subject = { ...dialog.data, id: dialog.data?.id || `s${Date.now()}`, name: values.name.trim(), code: values.code.trim(), color: values.color, portal: values.portal === '' ? null : Number(values.portal) };
      update(current => ({ ...current, subjects: dialog.data ? current.subjects.map(item => item.id === subject.id ? subject : item) : [...current.subjects, subject] }));
      notify(dialog.data ? 'Subject updated.' : 'Subject added.');
    } else if (dialog.type === 'class') {
      const item = { day: Number(values.day), time: values.time, subject: values.subject };
      const editIndex = dialog.data?.index;
      const duplicate = tracker.timetable.some((entry, index) => index !== editIndex && Number(entry.day) === item.day && entry.time === item.time && entry.subject === item.subject);
      if (duplicate && !window.confirm('This class is already on the timetable at that time. Save a duplicate anyway?')) return;
      update(current => ({ ...current, timetable: editIndex == null ? [...current.timetable, item] : current.timetable.map((entry, index) => index === editIndex ? item : entry) }));
      notify(editIndex == null ? 'Class added to timetable.' : 'Timetable class updated.');
    }
    setDialog(null);
  }

  const openLog = log => {
    if (!tracker.subjects.length) return notify('Add a subject first.');
    setDialog({ type: 'log', data: log || null });
  };
  const openSubject = subject => setDialog({ type: 'subject', data: subject || null });
  const openClass = (item = null, index = null) => tracker.subjects.some(subject => !subject.archived) ? setDialog({ type: 'class', data: item ? { ...item, index } : null }) : notify('Add a subject first.');
  const quickLog = (subject, status) => {
    const entry = { date: dateKey(new Date()), subject, count: 1, status };
    if (tracker.logs.some(item => item.date === entry.date && item.subject === entry.subject && Number(item.count) === entry.count && item.status === entry.status) && !window.confirm('An identical attendance entry already exists for today. Log another one anyway?')) return;
    addLog(subject, status);
    notify(status === 'present' ? 'Present lecture logged.' : 'Absent lecture logged.');
  };
  const markToday = () => {
    const day = new Date().getDay();
    const classes = tracker.timetable.filter(item => Number(item.day) === day);
    const today = dateKey(new Date());
    const grouped = classes.reduce((result, item) => result.set(item.subject, (result.get(item.subject) || 0) + 1), new Map());
    const pending = [...grouped].filter(([subject]) => !tracker.logs.some(log => log.date === today && log.subject === subject));
    const duplicateCount = grouped.size - pending.length;
    if (!pending.length) return notify('Today’s scheduled classes are already marked present.');
    update(current => ({ ...current, logs: [...current.logs, ...pending.map(([subject, count], index) => ({ id: `l${Date.now()}-${index}`, date: today, subject, count, status: 'present' }))] }));
    const marked = pending.reduce((sum, [, count]) => sum + count, 0);
    notify(`${marked} lecture${marked === 1 ? '' : 's'} marked present${duplicateCount ? `; skipped ${duplicateCount} already logged subject${duplicateCount === 1 ? '' : 's'}` : ''}.`);
  };
  const removeLog = id => {
    const removed = tracker.logs.find(item => item.id === id);
    if (!removed || !window.confirm('Delete this attendance entry?')) return;
    update(current => ({ ...current, logs: current.logs.filter(item => item.id !== id) }));
    notify('Attendance entry deleted.', () => update(current => ({ ...current, logs: [...current.logs, removed] })));
  };
  const archiveSubject = id => {
    if (!window.confirm('Archive this subject? Its existing attendance records will be kept.')) return;
    const subject = tracker.subjects.find(item => item.id === id);
    const classes = tracker.timetable.filter(item => item.subject === id);
    update(current => ({ ...current, subjects: current.subjects.map(item => item.id === id ? { ...item, archived: true } : item), timetable: current.timetable.filter(item => item.subject !== id) }));
    notify('Subject archived; its attendance history is preserved.', () => update(current => ({ ...current, subjects: current.subjects.map(item => item.id === id ? { ...subject, archived: false } : item), timetable: [...current.timetable, ...classes] })));
  };
  const restoreSubject = id => {
    update(current => ({ ...current, subjects: current.subjects.map(item => item.id === id ? { ...item, archived: false } : item) }));
    notify('Subject restored.');
  };
  const removeClass = index => {
    const item = tracker.timetable[index];
    if (!item || !window.confirm('Remove this scheduled class?')) return;
    update(current => ({ ...current, timetable: current.timetable.filter((_, itemIndex) => itemIndex !== index) }));
    notify('Scheduled class removed.', () => update(current => ({ ...current, timetable: [...current.timetable.slice(0, index), item, ...current.timetable.slice(index)] })));
  };
  const saveProfile = values => {
    update(current => ({ ...current, profile: { name: values.name.trim(), program: values.program, semester: values.semester, threshold: Math.max(1, Math.min(100, Number(values.threshold) || 75)), start: values.start, end: values.end } }));
    notify('Semester settings saved.');
  };
  const resetSemester = () => {
    if (!window.confirm('Reset this semester? This clears all subjects, attendance entries, and timetable classes. Your profile and threshold settings will remain.')) return;
    const previous = { subjects: tracker.subjects, logs: tracker.logs, timetable: tracker.timetable };
    update(current => ({ ...current, subjects: [], logs: [], timetable: [] }));
    notify('Semester data reset.', () => update(current => ({ ...current, ...previous })));
  };
  const toggleTheme = () => { const next = !light; setLight(next); localStorage.setItem('lecturelyTheme', next ? 'light' : 'dark'); document.body.classList.toggle('light', next); };

  const logout = async () => {
    if (sync.state === 'saving' || sync.state === 'importing') return notify('Wait for the current save to finish.');
    if (sync.state === 'save-error' && !window.confirm('Sign out and discard unsaved changes?')) return;
    try { await onLogout(); } catch (error) { notify(error.message || 'Sign out failed.'); }
  };
  const migrate = async () => {
    if (!window.confirm('Import this browser’s local tracker into your empty cloud account? The local copy will be kept.')) return;
    try { await importLocal(); notify('Local tracker imported.'); }
    catch (error) { notify(error.message || 'Import failed.'); }
  };
  if (sync.state === 'importing') return <main className="auth-screen"><section className="panel">Importing local data…</section></main>;
  if (!tracker) return <main className="auth-screen"><section className="panel">
    {sync.state === 'load-error' ? <><p role="alert">Could not load your tracker. {sync.message}</p><button className="btn" onClick={retry}>Retry</button></> : <p>Loading your tracker…</p>}
    <button className="btn ghost full" onClick={logout}>Sign out</button>
    {toast && <p role="status">{toast.message}</p>}
  </section></main>;

  let page;
  if (view === 'dashboard') page = <DashboardPage tracker={tracker} onAddSubject={() => openSubject()} onQuickLog={quickLog} onMarkToday={markToday} />;
  if (view === 'calendar') page = <HistoryPage tracker={tracker} onAdd={() => openLog()} onEdit={log => openLog(log)} onDelete={removeLog} />;
  if (view === 'subjects') page = <SubjectsPage tracker={tracker} onAdd={() => openSubject()} onEdit={subject => openSubject(subject)} onArchive={archiveSubject} onRestore={restoreSubject} />;
  if (view === 'analytics') page = <AnalyticsPage tracker={tracker} />;
  if (view === 'settings') page = <SettingsPage tracker={tracker} user={user} onUpdateName={onUpdateName} onSave={saveProfile} onReset={resetSemester} onAddClass={() => openClass()} onEditClass={openClass} onRemoveClass={removeClass} />;

  return <><AppLayout view={view} onNavigate={setView} user={user} onLogout={logout} onLog={() => openLog()} onTheme={toggleTheme}>
    <div className="cloud-status" role="status">
      <span>{sync.state === 'saving' ? 'Saving…' : sync.state === 'save-error' ? `Save failed. ${sync.message}` : 'Cloud connected'}</span>
      {sync.state === 'save-error' && <><button className="mini" onClick={retry}>Retry save</button><button className="mini" onClick={() => { if (window.confirm('Discard unsaved changes and reload cloud data?')) reload(); }}>Reload cloud</button></>}
      {canImport && sync.state === 'ready' && <button className="mini" onClick={migrate}>Import local data</button>}
    </div>{page}</AppLayout>
    {dialog?.type === 'log' && <Modal title={dialog.data ? 'Edit lecture' : 'Log a lecture'} onClose={() => setDialog(null)} onSubmit={submitDialog}>{field('Date', 'date', dialog.data?.date || dateKey(new Date()), { type: 'date', required: true })}{selectField('Subject', 'subject', tracker.subjects.map(item => [item.id, `${item.name}${item.archived ? ' (archived)' : ''}`]), dialog.data?.subject || tracker.subjects.find(item => !item.archived)?.id)}{field('Lecture count', 'count', dialog.data?.count || 1, { type: 'number', min: 1, max: 20, required: true })}{selectField('Status', 'status', [['present', 'Present'], ['absent', 'Absent'], ['canceled', 'Canceled']], dialog.data?.status || 'present')}</Modal>}
    {dialog?.type === 'subject' && <Modal title={dialog.data ? 'Edit subject' : 'Add subject'} onClose={() => setDialog(null)} onSubmit={submitDialog}>{field('Subject name', 'name', dialog.data?.name, { required: true }, true)}{field('Subject code', 'code', dialog.data?.code)}{field('Color tag', 'color', dialog.data?.color || '#4489ff', { type: 'color' })}{field('Official portal attendance (%) · optional', 'portal', dialog.data?.portal, { type: 'number', min: 0, max: 100, step: '.01' }, true)}</Modal>}
    {dialog?.type === 'class' && <Modal title={dialog.data ? 'Edit scheduled class' : 'Add timetable class'} onClose={() => setDialog(null)} onSubmit={submitDialog}>{selectField('Day', 'day', ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => [index, day]), dialog.data?.day ?? 1)}{field('Start time', 'time', dialog.data?.time || '09:00', { type: 'time', required: true })}{selectField('Subject', 'subject', tracker.subjects.filter(item => !item.archived).map(item => [item.id, item.name]), dialog.data?.subject || tracker.subjects.find(item => !item.archived)?.id, true)}</Modal>}
    {toast && <div className="toast" role="status" aria-live="polite"><span>{toast.message}</span>{toast.undo && <button className="toast-undo" onClick={() => { toast.undo(); window.clearTimeout(toastTimer.current); setToast(null); }}>Undo</button>}</div>}
  </>;
}
