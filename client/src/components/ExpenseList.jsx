import { formatDate, formatMoney } from '../utils/format.js';

export default function ExpenseList({ expenses, memberCount, nameOf, onEdit, onDelete }) {
  function splitText(expense) {
    if (expense.splitBetween.length === memberCount) return 'split between everyone';
    return `split between ${expense.splitBetween.map(nameOf).join(', ')}`;
  }

  return (
    <ul className="rows">
      {expenses.map((expense) => (
        <li key={expense._id}>
          <div className="grow">
            <strong>{expense.description}</strong>
            <span className="tag">{expense.category}</span>
            <p className="muted">
              {nameOf(expense.paidBy)} paid on {formatDate(expense.date)}, {splitText(expense)}
            </p>
          </div>
          <span className="money amount">{formatMoney(expense.amountPaise)}</span>
          <span className="row-actions">
            <button
              type="button"
              className="link"
              aria-label={`Edit ${expense.description}`}
              onClick={() => onEdit(expense)}
            >
              Edit
            </button>
            <button
              type="button"
              className="link"
              aria-label={`Delete ${expense.description}`}
              onClick={() => onDelete(expense)}
            >
              Delete
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}
