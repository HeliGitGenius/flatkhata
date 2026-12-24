import { formatMoney } from '../utils/format.js';

export default function SettleUp({ settlements, nameOf, onSettle, busy, paidRows }) {
  if (settlements.length === 0) {
    return <p className="muted">Everyone is settled up. Nobody owes anything.</p>;
  }

  return (
    <ul className="rows">
      {settlements.map((settlement) => (
        <li key={`${settlement.from}-${settlement.to}`}>
          <span className="grow">
            {nameOf(settlement.from)} pays {nameOf(settlement.to)}{' '}
            <strong className="money">{formatMoney(settlement.amountPaise)}</strong>
          </span>
          <span className="settle-action">
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={() => onSettle(settlement)}
            >
              Mark as paid
            </button>
            {paidRows.includes(settlement) && <strong className="stamp">PAID</strong>}
          </span>
        </li>
      ))}
    </ul>
  );
}
