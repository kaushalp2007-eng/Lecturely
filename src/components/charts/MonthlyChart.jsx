import { formatMonth, formatPercent, getAttendance } from '../../utils/attendance.js';

export default function MonthlyChart({ logs, months, selected, onChange, average }) {
  const visibleMonths = selected === 'all' ? months : months.filter(month => month === selected);
  const monthlyOverall = selected === 'all'
    ? (() => { const all = months.reduce((sum, month) => { const item = getAttendance(logs, null, month); return { attended: sum.attended + item.attended, conducted: sum.conducted + item.conducted }; }, { attended: 0, conducted: 0 }); return all.conducted ? all.attended / all.conducted * 100 : 0; })()
    : getAttendance(logs, null, selected).percent;
  return <><div className="panelhead"><div className="headtitle"><span>▥</span><h2>Monthly summary</h2></div><select className="select" value={selected} onChange={event => onChange(event.target.value)}><option value="all">All months</option>{months.map(month => <option key={month} value={month}>{formatMonth(month)}</option>)}</select></div><div className="chartbox"><div className="chart">{visibleMonths.length ? visibleMonths.map((month, index) => { const stats = getAttendance(logs, null, month); return <div className="chartcol" key={month}><b>{formatPercent(stats.percent)}</b><span style={{ height: `${Math.max(2, stats.percent)}%`, background: ['#398aff', '#a45cff', '#26d99b', '#ffb838'][index % 4] }} /><small>{formatMonth(month).split(' ')[0]}</small></div>; }) : <div className="empty">No monthly data yet</div>}</div><div className="chartside">Monthly overall<strong>{formatPercent(monthlyOverall)}</strong><div className="avg">Avg of monthly %<strong>{formatPercent(average)}</strong></div></div></div><div style={{ height: 24 }} /></>;
}
