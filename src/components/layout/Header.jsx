export default function Header({ view, onLog, onTheme }) {
  const titles = {
    dashboard: ['Your attendance, at a glance.', 'Track lectures. Stay on top of your semester.'],
    calendar: ['Lecture history', 'Review, edit, or verify any class you logged.'],
    subjects: ['Your subjects', 'Manage subjects and compare portal attendance.'],
    analytics: ['Attendance analytics', 'Understand monthly trends and subject progress.'],
    settings: ['Settings', 'Personalize your semester and weekly timetable.'],
  };
  const [title, subtitle] = titles[view];
  return <header className="header"><div><h1>{title}</h1><p>{subtitle}</p></div><div className="header-actions"><span className="date-pill">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span><button className="iconbtn" onClick={onTheme} title="Toggle light and dark mode">☼</button><button className="btn small" onClick={onLog}>＋ Log lecture</button></div></header>;
}
