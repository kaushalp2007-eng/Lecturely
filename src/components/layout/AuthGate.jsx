import { useEffect, useState } from 'react';
import { supabase } from '../../services/supabase.js';
import App from '../../App.jsx';
import { validateName } from '../../utils/account.js';

function EyeIcon({ visible }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {visible && <path d="m3 3 18 18" />}
  </svg>;
}

export default function AuthGate() {
  const [session, setSession] = useState(undefined);
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (active) { setSession(data.session); if (error) setMessage(error.message); }
    }).catch(error => { if (active) { setSession(null); setMessage(error.message); } });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  async function submit(event) {
    event.preventDefault();
    const { email, password, fullName } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setMessage('');
    try {
      const { data, error } = mode === 'login'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { data: { full_name: validateName(fullName || '') } } });
      if (error) throw error;
      if (!data.session && mode === 'signup') setMessage('Check your email to confirm your account, then log in.');
    } catch (error) { setMessage(error.message || 'Unable to connect. Please try again.'); }
    finally { setBusy(false); }
  }

  if (!supabase) return <main className="auth-screen"><div className="panel">Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to continue.</div></main>;
  if (session === undefined) return <main className="auth-screen"><div className="panel">Loading session…</div></main>;
  if (session) return <App key={session.user.id} user={session.user} onUpdateName={async value => {
    const { data, error } = await supabase.auth.updateUser({ data: { full_name: validateName(value) } });
    if (error) throw error;
    setSession(current => current ? { ...current, user: data.user } : current);
    return data.user;
  }} onLogout={async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }} />;
  return <main className="auth-screen"><section className="panel auth-panel">
    <div className="brand"><div className="logo">✦</div><div>Lecturely<small>ATTENDANCE TRACKER</small></div></div>
    <h1>{mode === 'login' ? 'Log in' : 'Create an account'}</h1>
    <form onSubmit={submit}>
      {mode === 'signup' && <div className="field"><label htmlFor="auth-name">Full name</label><input id="auth-name" name="fullName" autoComplete="name" minLength={2} maxLength={100} required /></div>}
      <div className="field"><label htmlFor="auth-email">Email</label><input id="auth-email" name="email" type="email" autoComplete="email" required /></div>
      <div className="field"><label htmlFor="auth-password">Password</label><div className="password-field">
        <input key={mode} id="auth-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required />
        <button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}><EyeIcon visible={showPassword} /></button>
      </div></div>
      {message && <p role="status">{message}</p>}
      <button className="btn full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}</button>
    </form>
    <button className="btn ghost full" disabled={busy} onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setShowPassword(false); setMessage(''); }}>{mode === 'login' ? 'Create an account' : 'Back to login'}</button>
  </section></main>;
}
