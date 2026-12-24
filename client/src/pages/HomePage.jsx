import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import NewGroupForm from '../components/NewGroupForm.jsx';

export default function HomePage() {
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api
      .listGroups()
      .then(setGroups)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="columns">
      <section>
        <h1>Who paid for what, and who owes whom</h1>
        <ErrorMessage message={error} />
        {!groups && !error && <p className="muted">Loading groups…</p>}
        {groups?.length === 0 && (
          <p className="muted">No groups yet. Create one to start adding expenses.</p>
        )}
        <ul className="rows">
          {groups?.map((group) => (
            <li key={group._id}>
              <Link to={`/groups/${group._id}`} className="group-link">
                <strong>{group.name}</strong>
                <span className="muted">
                  {group.members.map((member) => member.name).join(', ')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <aside>
        <NewGroupForm onCreated={(group) => navigate(`/groups/${group._id}`)} />
      </aside>
    </div>
  );
}
