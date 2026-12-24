import { formatDate, formatMoney } from '../utils/format.js';

export default function PaymentList({ payments, nameOf, onDelete }) {
  return (
    <ul className="rows">
      {payments.map((payment) => (
        <li key={payment._id}>
          <div className="grow">
            {nameOf(payment.from)} paid {nameOf(payment.to)}
            <p className="muted">{formatDate(payment.date)}</p>
          </div>
          <span className="money amount">{formatMoney(payment.amountPaise)}</span>
          <button type="button" className="link" onClick={() => onDelete(payment)}>
            Undo
          </button>
        </li>
      ))}
    </ul>
  );
}
