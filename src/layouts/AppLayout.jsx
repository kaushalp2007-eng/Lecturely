import Sidebar from '../components/layout/Sidebar.jsx';
import Header from '../components/layout/Header.jsx';

export default function AppLayout({ view, onNavigate, user, onLogout, onLog, onTheme, children }) {
  return <div className="shell"><Sidebar view={view} onNavigate={onNavigate} user={user} onLogout={onLogout} /><main className="main"><Header view={view} onLog={onLog} onTheme={onTheme} />{children}</main></div>;
}
