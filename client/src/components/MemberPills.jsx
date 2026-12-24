const MAX_SHOWN = 5;

export default function MemberPills({ members }) {
  const hiddenCount = members.length - MAX_SHOWN;

  return (
    <ul className="pills">
      {members.slice(0, MAX_SHOWN).map((member) => (
        <li key={member._id}>{member.name}</li>
      ))}
      {hiddenCount > 0 && <li>+{hiddenCount} more</li>}
    </ul>
  );
}
