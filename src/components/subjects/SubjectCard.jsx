import { formatPercent, getAttendanceInsight, statusClass } from '../../utils/attendance.js';

export default function SubjectCard({ subject, attendance, threshold, onQuickLog }) {
  const tone = attendance.conducted ? statusClass(attendance.percent, threshold) : 'neutral';
  const color = tone === 'neutral' ? 'var(--muted)' : tone === 'good' ? 'var(--green)' : tone === 'warn' ? 'var(--amber)' : 'var(--red)';
  return <article className="subject"><div className="subjectrow"><span className="swatch" style={{ background: subject.color }} /><div><div className="subjname">{subject.name}</div><div className="code">{subject.code}</div></div><div className="pct">{formatPercent(attendance.percent)}<small>{attendance.attended} / {attendance.conducted}</small></div></div><div className="progressrow"><div className="progress"><span style={{ width: `${Math.min(100, attendance.percent)}%`, background: color }} /></div><div className="quick"><button className="mini present" onClick={() => onQuickLog(subject.id, 'present')}>＋ Present</button><button className="mini absent" onClick={() => onQuickLog(subject.id, 'absent')}>＋ Absent</button></div></div><div className="hint" style={{ color }}>{!attendance.conducted ? '' : attendance.percent >= threshold ? '✓' : '⚠'} {getAttendanceInsight(attendance, threshold)}</div></article>;
}
