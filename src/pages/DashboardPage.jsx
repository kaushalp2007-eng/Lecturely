import { useState } from 'react';
import Panel from '../components/attendance/Panel.jsx';
import SummaryCards from '../components/attendance/SummaryCards.jsx';
import SubjectCard from '../components/subjects/SubjectCard.jsx';
import MonthlyChart from '../components/charts/MonthlyChart.jsx';
import { formatMonth, formatPercent, getAttendance, getAttendanceInsight, getMonthlyAverage, statusClass } from '../utils/attendance.js';

export default function DashboardPage({ tracker, onAddSubject, onQuickLog, onMarkToday }) {
  const { logs, timetable, profile } = tracker;
  const subjects = tracker.subjects.filter(subject => !subject.archived);
  const months = [...new Set(logs.filter(log => log.status !== 'canceled').map(log => log.date.slice(0, 7)))].sort();
  const [chartMonth, setChartMonth] = useState('all');
  const [subjectMonth, setSubjectMonth] = useState(months.at(-1) || '');
  const overall = getAttendance(logs);
  const average = getMonthlyAverage(logs, months);
  const riskCount = subjects.filter(subject => { const stats = getAttendance(logs, subject.id); return stats.conducted && stats.percent < profile.threshold; }).length;
  const today = new Date();
  const todayClasses = timetable.filter(item => Number(item.day) === today.getDay()).sort((a, b) => a.time.localeCompare(b.time));
  const subjectStats = subjects.map(subject => [subject, getAttendance(logs, subject.id)]);
  const trackedCount = subjectStats.filter(([, stats]) => stats.conducted > 0).length;
  const safeCount = subjectStats.filter(([, stats]) => stats.conducted > 0 && stats.percent >= profile.threshold).length;
  const lowest = subjectStats.filter(([, stats]) => stats.conducted).sort((a, b) => a[1].percent - b[1].percent)[0];
  return <><SummaryCards overall={overall} average={average} riskCount={riskCount} subjectCount={subjects.length} threshold={profile.threshold} /><div className="grid"><div className="leftcol">
    <Panel title="My subjects" icon="▱" action={<button className="btn small" onClick={onAddSubject}>＋ Add subject</button>}>
      {subjects.length ? subjectStats.map(([subject, stats]) => <SubjectCard key={subject.id} subject={subject} attendance={stats} threshold={profile.threshold} onQuickLog={onQuickLog} />) : <div className="empty">Add a subject to start tracking.</div>}
    </Panel>
    <Panel title="Key insights" icon="✦"><div className="keypoints">{!overall.conducted ? <div style={{ color: 'var(--muted)' }}>Start logging lectures to receive attendance insights.</div> : <><div><span className="check">●</span>Your overall attendance is <b className={statusClass(overall.percent, profile.threshold)}>{formatPercent(overall.percent)}</b>, {overall.percent >= profile.threshold ? 'above' : 'below'} the {profile.threshold}% threshold.</div>{trackedCount > 0 && <div><span className="check">●</span>{safeCount} subject{safeCount === 1 ? ' is' : 's are'} on track{trackedCount - safeCount ? `, ${trackedCount - safeCount} need attention` : ''}.</div>}{lowest && <div><span className="check">●</span>{lowest[0].name}: {getAttendanceInsight(lowest[1], profile.threshold)}</div>}</>}</div></Panel>
    <div style={{ display: 'flex', gap: 8 }}><button className="btn ghost" onClick={() => window.dispatchEvent(new Event('attendance:csv'))}>⇩ Export CSV</button><button className="btn ghost" onClick={() => window.dispatchEvent(new Event('attendance:json'))}>⇩ Export JSON</button></div>
  </div><div className="rightcol">
    <Panel title="Today's schedule" icon="▦" action={<span className="date-pill">{today.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>}>
      {todayClasses.length ? todayClasses.map((item, index) => { const subject = subjects.find(entry => entry.id === item.subject); return subject && <div className="scheduleitem" key={`${item.subject}-${item.time}-${index}`}><span className="dot" style={{ background: subject.color }} /><strong>{subject.name}</strong><time>{item.time}</time></div>; }) : <div className="empty" style={{ padding: '18px 5px' }}>No classes on your timetable today. Add your weekly schedule in Settings.</div>}
      <button className="btn full" disabled={!todayClasses.length} style={{ opacity: todayClasses.length ? 1 : .55 }} onClick={onMarkToday}>✓ Mark today's classes</button>
    </Panel>
    <section className="panel"><MonthlyChart logs={logs} months={months} selected={chartMonth} onChange={setChartMonth} average={average} /></section>
    <Panel title="Monthly subject attendance" icon="▦" action={<select className="select" value={subjectMonth} onChange={event => setSubjectMonth(event.target.value)}><option value="">Select month</option>{months.map(month => <option key={month} value={month}>{formatMonth(month)}</option>)}</select>}>
      <div className="tablewrap"><table className="table"><thead><tr><th>Subject</th><th>Conducted</th><th>Attended</th><th>Attendance</th></tr></thead><tbody>{subjects.map(subject => { const stats = getAttendance(logs, subject.id, subjectMonth || null); return <tr key={subject.id}><td>{subject.name}</td><td>{stats.conducted}</td><td>{stats.attended}</td><td className={stats.conducted ? statusClass(stats.percent, profile.threshold) : undefined}>{formatPercent(stats.percent)}</td></tr>; })}</tbody></table></div>
    </Panel>
  </div></div></>;
}
