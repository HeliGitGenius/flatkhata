import { useState } from 'react';
import { CATEGORIES } from '../utils/categories.js';
import { formatMoney, parseRupees, today } from '../utils/format.js';
import ErrorMessage from './ErrorMessage.jsx';

function initialValues(expense, members) {
  if (expense) {
    return {
      description: expense.description,
      amount: String(expense.amountPaise / 100),
      category: expense.category,
      paidBy: expense.paidBy,
      splitBetween: expense.splitBetween,
      date: expense.date.slice(0, 10),
    };
  }
  return {
    description: '',
    amount: '',
    category: 'Groceries',
    paidBy: members[0]._id,
    splitBetween: members.map((member) => member._id),
    date: today(),
  };
}

// Used for both adding and editing. `expense` is only passed when editing.
export default function ExpenseForm({ members, expense, onSave, onCancel }) {
  const [values, setValues] = useState(() => initialValues(expense, members));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const amountPaise = parseRupees(values.amount);
  const people = values.splitBetween.length;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function toggleMember(memberId) {
    setValues((current) => ({
      ...current,
      splitBetween: current.splitBetween.includes(memberId)
        ? current.splitBetween.filter((id) => id !== memberId)
        : [...current.splitBetween, memberId],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!amountPaise) return setError('Enter an amount like 250 or 250.50');
    if (people === 0) return setError('Choose at least one person to split with');

    setError('');
    setSaving(true);
    try {
      await onSave({
        description: values.description,
        category: values.category,
        paidBy: values.paidBy,
        splitBetween: values.splitBetween,
        date: values.date,
        amountPaise,
      });
      if (!expense) setValues(initialValues(null, members));
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="stack">
      <h2>{expense ? 'Edit expense' : 'Add an expense'}</h2>
      <label>
        What was it for?
        <input
          name="description"
          value={values.description}
          onChange={handleChange}
          placeholder="Vegetables and milk"
          maxLength={80}
          required
          // On a phone the form is below the list, so focusing it also scrolls to it.
          autoFocus={Boolean(expense)}
        />
      </label>
      <div className="pair">
        <label>
          Amount (₹)
          <input
            name="amount"
            value={values.amount}
            onChange={handleChange}
            inputMode="decimal"
            placeholder="640"
            required
          />
        </label>
        <label>
          Date
          <input
            type="date"
            name="date"
            value={values.date}
            onChange={handleChange}
            max={today()}
            required
          />
        </label>
      </div>
      <div className="pair">
        <label>
          Paid by
          <select name="paidBy" value={values.paidBy} onChange={handleChange}>
            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Category
          <select name="category" value={values.category} onChange={handleChange}>
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset>
        <legend>Split between</legend>
        {members.map((member) => (
          <label key={member._id} className="check">
            <input
              type="checkbox"
              checked={values.splitBetween.includes(member._id)}
              onChange={() => toggleMember(member._id)}
            />
            {member.name}
          </label>
        ))}
      </fieldset>
      {amountPaise > 0 && people > 0 && (
        <p className="muted">About {formatMoney(amountPaise / people)} each</p>
      )}
      <ErrorMessage message={error} />
      <div className="actions">
        <button type="submit" disabled={saving}>
          {expense ? 'Save changes' : 'Add expense'}
        </button>
        {expense && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
