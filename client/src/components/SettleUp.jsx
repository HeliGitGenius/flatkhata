import { formatMoney } from '../utils/format.js';

export default function SettleUp({ settlements, nameOf, onSettle, busy, paidRows }) {
  if (settlements.length === 0) {
    return <p className="muted">Everyone is settled up. Nobody owes anything.</p>;
  }

  return (
    <ul className="rows">
      {settlements.map((settlement) => {
        // Worked out once, so the stamp and the button can never disagree:
        // a row that is already paid must not be clickable a second time,
        // not even when a failed reload leaves the old rows on screen.
        const paid = paidRows.includes(settlement);

        return (
          <li key={`${settlement.from}-${settlement.to}`}>
            <span className="grow">
              {nameOf(settlement.from)} pays {nameOf(settlement.to)}{' '}
              <strong className="money">{formatMoney(settlement.amountPaise)}</strong>
            </span>
            <span className="settle-action">
              <button
                type="button"
                className="secondary"
                disabled={busy || paid}
                onClick={() => onSettle(settlement)}
              >
                Mark as paid
              </button>
              {paid && <strong className="stamp">PAID</strong>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
