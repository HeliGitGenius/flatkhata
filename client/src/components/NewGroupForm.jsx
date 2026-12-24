import { useState } from 'react';
import { api } from '../api/api.js';
import ErrorMessage from './ErrorMessage.jsx';

export default function NewGroupForm({ onCreated }) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);

    const memberNames = members
      .split(',')
      .map((member) => member.trim())
      .filter(Boolean);

    try {
      onCreated(await api.createGroup({ name, members: memberNames }));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="stack">
      <h2>Start a new khata</h2>
      <label>
        Group name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Flat 302"
          maxLength={50}
          required
        />
      </label>
      <label>
        Members, separated by commas
        <input
          value={members}
          onChange={(event) => setMembers(event.target.value)}
          placeholder="Asha, Riya, Zoya"
          required
        />
      </label>
      <ErrorMessage message={error} />
      <button type="submit" disabled={saving}>
        {saving ? 'Creating…' : 'Create group'}
      </button>
    </form>
  );
}
