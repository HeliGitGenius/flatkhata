import { formatMoney } from '../utils/format.js';

function Side({ title, people, className }) {
  const total = people.reduce((sum, person) => sum + Math.abs(person.netPaise), 0);

  return (
    <div className={`side ${className}`}>
      <h3>{title}</h3>
      <ul>
        {people.map((person) => (
          <li key={person.memberId}>
            <span>{person.name}</span>
            <span className="money">{formatMoney(Math.abs(person.netPaise))}</span>
          </li>
        ))}
        {people.length === 0 && <li className="muted">Nobody</li>}
      </ul>
      <p className="side-total">
        <span>Total</span>
        <span className="money">{formatMoney(total)}</span>
      </p>
    </div>
  );
}

// Laid out like a real khata: one side owes, the other gets back,
// and the two totals must always match.
export default function BalanceTable({ balances, settled }) {
  return (
    <div className="ledger">
      <Side
        title="Owes"
        className="owes"
        people={balances.filter((balance) => balance.netPaise < 0)}
      />
      <Side
        title="Gets back"
        className="gets"
        people={balances.filter((balance) => balance.netPaise > 0)}
      />
      {settled && <p className="sticker">All settled</p>}
    </div>
  );
}
