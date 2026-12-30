import { useState } from 'react';
import Panel from '../attendance/Panel.jsx';
import { accountName, validateName } from '../../utils/account.js';

export default function AccountSettings({ user, onUpdateName }) {
  const [name, setName] = useState(() => accountName(user));
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  async function save(event) {
    event.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const value = validateName(name);
      await onUpdateName(value);
      setName(value);
      setFeedback({ message: 'Account name saved.' });
    } catch (error) {
      setFeedback({ message: error.message || 'Could not save your account name.', error: true });
    } finally { setBusy(false); }
  }
  return <Panel title="Account" icon="♙" className="sectionpanel"><form className="form account-form" onSubmit={save}>
    <div className="field"><label htmlFor="account-name">Full name</label><input id="account-name" value={name} onChange={event => setName(event.target.value)} minLength={2} maxLength={100} required /></div>
    <div className="field"><label htmlFor="account-email">Registered email</label><input id="account-email" type="email" value={user?.email || ''} readOnly /></div>
    <div className="field wide"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
    {feedback && <p className={`field wide ${feedback.error ? 'bad' : 'good'}`} role="status">{feedback.message}</p>}
  </form></Panel>;
}
