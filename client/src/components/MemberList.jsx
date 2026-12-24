import { useState } from 'react';

export default function MemberList({ members, onAdd, onRemove, busy }) {
  const [name, setName] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const added = await onAdd(name);
    if (added) setName('');
  }

  return (
    <>
      <ul className="rows">
        {members.map((member) => (
          <li key={member._id}>
            <span className="grow">{member.name}</span>
            <button
              type="button"
              className="link"
              aria-label={`Remove ${member.name}`}
              disabled={busy}
              onClick={() => onRemove(member)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="inline-form">
        <input
          aria-label="New member name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="New member"
          maxLength={30}
          required
        />
        <button type="submit" className="secondary" disabled={busy}>
          Add member
        </button>
      </form>
    </>
  );
}
