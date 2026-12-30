const items = [['dashboard', '⌂', 'Dashboard'], ['calendar', '▦', 'History & Calendar'], ['subjects', '▱', 'Subjects'], ['analytics', '▥', 'Analytics'], ['settings', '⚙', 'Settings']];

export default function Sidebar({ view, onNavigate, profile }) {
  const initials = profile.name ? profile.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase() : 'ST';
  return <>
    <aside className="sidebar">
      <div className="brand"><div className="logo">✦</div><div>Lecturely<small>ATTENDANCE TRACKER</small></div></div>
      <nav className="nav">{items.map(([id, icon, label]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => onNavigate(id)}><i>{icon}</i><span>{label}</span></button>)}<button onClick={() => window.dispatchEvent(new Event('attendance:export'))}><i>⇩</i><span>Export Data</span></button></nav>
      <div className="sidebottom"><div className="profile"><div className="avatar">{initials}</div><div><strong>{profile.name || 'Your profile'}</strong><small>{[profile.program, profile.semester].filter(Boolean).join(' · ') || 'Semester tracker'}</small></div></div></div>
    </aside>
    <nav className="mobiletop">{items.map(([id, icon, label]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => onNavigate(id)}><i>{icon}</i>{label.split(' ')[0]}</button>)}</nav>
  </>;
}
