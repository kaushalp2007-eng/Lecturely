import { useEffect, useRef, useState } from 'react';
import { accountInitials, accountName } from '../../utils/account.js';

const items = [['dashboard', '⌂', 'Dashboard'], ['calendar', '▦', 'History & Calendar'], ['subjects', '▱', 'Subjects'], ['analytics', '▥', 'Analytics'], ['settings', '⚙', 'Settings']];

export default function Sidebar({ view, onNavigate, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const desktop = useRef(null);
  const mobile = useRef(null);
  const menu = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    const close = event => {
      if (!desktop.current?.contains(event.target) && !mobile.current?.contains(event.target) && !menu.current?.contains(event.target)) setMenuOpen(false);
    };
    const escape = event => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, [menuOpen]);
  return <>
    <aside className="sidebar">
      <div className="brand"><div className="logo">✦</div><div>Lecturely<small>ATTENDANCE TRACKER</small></div></div>
      <nav className="nav">{items.map(([id, icon, label]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => onNavigate(id)}><i>{icon}</i><span>{label}</span></button>)}<button onClick={() => window.dispatchEvent(new Event('attendance:export'))}><i>⇩</i><span>Export Data</span></button></nav>
      <div className="sidebottom" ref={desktop}><button className="profile account-trigger" aria-expanded={menuOpen} aria-controls="account-menu" onClick={() => setMenuOpen(!menuOpen)}><span className="avatar">{accountInitials(user)}</span><span className="account-text"><strong>{accountName(user)}</strong><small>My account</small></span><span aria-hidden="true">⌃</span></button></div>
    </aside>
    <nav className="mobiletop">{items.map(([id, icon, label]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => onNavigate(id)}><i>{icon}</i>{label.split(' ')[0]}</button>)}<button ref={mobile} aria-expanded={menuOpen} aria-controls="account-menu" onClick={() => setMenuOpen(!menuOpen)}><i>♙</i>Account</button></nav>
    {menuOpen && <div ref={menu} id="account-menu" className="account-menu panel"><strong>{accountName(user)}</strong><small>{user?.email}</small><button onClick={() => { setMenuOpen(false); onNavigate('settings'); }}>Account Settings</button><button onClick={() => { setMenuOpen(false); onLogout(); }}>Log out</button></div>}
  </>;
}

