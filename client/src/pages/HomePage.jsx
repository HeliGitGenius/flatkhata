import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import KhataBook from '../components/KhataBook.jsx';
import MemberPills from '../components/MemberPills.jsx';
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

  const myGroups = (
    <>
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
              <MemberPills members={group.members} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );

  return (
    <KhataBook
      left={myGroups}
      right={<NewGroupForm onCreated={(group) => navigate(`/groups/${group._id}`)} />}
    />
  );
}
