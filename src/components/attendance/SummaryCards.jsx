import { formatPercent } from '../../utils/attendance.js';

export default function SummaryCards({ overall, average, riskCount, subjectCount, threshold }) {
  const cards = [
    ['✓', 'True overall attendance', formatPercent(overall.percent), `${overall.attended} / ${overall.conducted} lectures`, '#1dc981', overall.percent],
    ['▥', 'Average of monthly %', formatPercent(average), 'Across active months', '#9060ff', average],
    ['☷', 'Total lectures', `${overall.attended} / ${overall.conducted}`, 'Attended / conducted', '#2799ff', overall.conducted ? overall.attended / overall.conducted * 100 : 0],
    ['⚠', 'Classes at risk', `${riskCount} subject${riskCount === 1 ? '' : 's'}`, `Below ${threshold}%`, overall.conducted ? '#ff536b' : '#9daac8', subjectCount ? 100 * riskCount / subjectCount : 0],
  ];
  return <div className="cards">{cards.map(([icon, label, value, sub, color, amount]) => <article className="card" key={label}><div className="cardtop"><div className="metricicon" style={{ background: `${color}25`, color }}>{icon}</div><div><label>{label}</label><div className="value">{value}</div><div className="sub">{sub}</div></div></div><div className="bar"><span style={{ width: `${Math.min(100, amount)}%`, background: color }} /></div></article>)}</div>;
}
