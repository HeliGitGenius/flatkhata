import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/api.js';
import BalanceTable from '../components/BalanceTable.jsx';
import CategoryTotals from '../components/CategoryTotals.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseList from '../components/ExpenseList.jsx';
import MemberList from '../components/MemberList.jsx';
import PaymentList from '../components/PaymentList.jsx';
import SettleUp from '../components/SettleUp.jsx';
import { CATEGORIES } from '../utils/categories.js';
import { formatMoney, today } from '../utils/format.js';

const STAMP_TIME = 700;

export default function GroupPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  // Kept here and not in ExpenseForm, which starts fresh after every edit.
  const [savedMessage, setSavedMessage] = useState('');
  const [saving, setSaving] = useState(false);
  // Settlements that were just paid. Cleared whenever a successful reload
  // brings in a fresh list, so stamps never outlive the rows they marked.
  const [paidRows, setPaidRows] = useState([]);
  // Changing this number makes the effect below fetch everything again.
  const [version, setVersion] = useState(0);
  const [loadedVersion, setLoadedVersion] = useState(0);
  // Buttons stay disabled until the new list is on screen, or loading it failed.
  const busy = saving || loadedVersion !== version;

  useEffect(() => {
    // If the filter changes while a request is still running, its late
    // answer must not replace the newer one.
    let outdated = false;

    Promise.all([
      api.getGroup(groupId),
      api.getSummary(groupId),
      api.listExpenses(groupId, category),
      api.listPayments(groupId),
    ])
      .then(([group, summary, expenses, payments]) => {
        if (outdated) return;
        setData({ group, summary, expenses, payments });
        setPaidRows([]);
        // This load worked, so an error from an earlier one is out of date.
        setError('');
        setLoadedVersion(version);
      })
      .catch((err) => {
        if (outdated) return;
        setError(err.message);
        setLoadedVersion(version);
      });

    return () => {
      outdated = true;
    };
  }, [groupId, category, version]);

  const reload = () => setVersion((current) => current + 1);

  // Runs a change, then reloads so the balances match what is in the database.
  async function run(change) {
    setError('');
    setSavedMessage('');
    setSaving(true);
    try {
      await change();
      reload();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  function settle(settlement) {
    run(async () => {
      await api.createPayment(groupId, { ...settlement, date: today() });
      setPaidRows((rows) => [...rows, settlement]);
      // Set after run() has cleared it, so the stamp is not the only confirmation.
      setSavedMessage(
        `${nameOf(settlement.from)} paid ${nameOf(settlement.to)} ${formatMoney(settlement.amountPaise)}`
      );
      // Gives the stamp time to be seen before the list updates.
      await new Promise((resolve) => setTimeout(resolve, STAMP_TIME));
    });
  }

  // Not wrapped in run() because the form shows its own errors.
  async function saveExpense(values) {
    if (editing) {
      await api.updateExpense(groupId, editing._id, values);
      setEditing(null);
    } else {
      await api.createExpense(groupId, values);
    }
    const action = editing ? 'Saved' : 'Added';
    setSavedMessage(`${action} ${values.description.trim()}, ${formatMoney(values.amountPaise)}`);
    reload();
  }

  function startEditing(expense) {
    setSavedMessage('');
    setEditing(expense);
  }

  function deleteExpense(expense) {
    if (!window.confirm(`Delete "${expense.description}"?`)) return;
    if (editing?._id === expense._id) setEditing(null);
    run(() => api.deleteExpense(groupId, expense._id));
  }

  async function deleteGroup() {
    if (!window.confirm('Delete this group with all its expenses and payments?')) return;
    try {
      await api.deleteGroup(groupId);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  if (!data) {
    return error ? (
      <>
        <ErrorMessage message={error} />
        <Link to="/">Back to your groups</Link>
      </>
    ) : (
      <p className="muted">Loading…</p>
    );
  }

  const { group, summary, expenses, payments } = data;
  // The total covers all expenses, also when the list below is filtered.
  const settled = summary.totalPaise > 0 && summary.settlements.length === 0;
  const nameOf = (memberId) => group.members.find((member) => member._id === memberId)?.name;

  return (
    <>
      <Link to="/" className="back-link">
        All groups
      </Link>
      <div className="title-row">
        <h1>{group.name}</h1>
        <p>
          Spent so far <strong className="money">{formatMoney(summary.totalPaise)}</strong>
        </p>
      </div>
      <ErrorMessage message={error} />

      <BalanceTable balances={summary.balances} settled={settled} />

      <div className="columns">
        <div>
          <section>
            <h2>Settle up</h2>
            <SettleUp
              settlements={summary.settlements}
              nameOf={nameOf}
              busy={busy}
              paidRows={paidRows}
              onSettle={settle}
            />
          </section>

          <CategoryTotals totals={summary.categoryTotals} groupTotalPaise={summary.totalPaise} />

          <section>
            <div className="title-row">
              <h2>Expenses</h2>
              <select
                aria-label="Filter by category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>
            {expenses.length === 0 ? (
              <p className="muted">
                {category ? `No ${category.toLowerCase()} expenses.` : 'No expenses yet. Add the first one.'}
              </p>
            ) : (
              <ExpenseList
                expenses={expenses}
                memberCount={group.members.length}
                nameOf={nameOf}
                onEdit={startEditing}
                onDelete={deleteExpense}
              />
            )}
          </section>

          {payments.length > 0 && (
            <section>
              <h2>Payments</h2>
              <PaymentList
                payments={payments}
                nameOf={nameOf}
                onDelete={(payment) => run(() => api.deletePayment(groupId, payment._id))}
              />
            </section>
          )}
        </div>

        <aside>
          {/* A change in any field of the form also reaches this div. */}
          <div onChange={() => setSavedMessage('')}>
            {/* The key gives the form fresh state when the expense or the members change. */}
            <ExpenseForm
              key={editing?._id ?? `new-${group.members.length}`}
              members={group.members}
              expense={editing}
              onSave={saveExpense}
              onCancel={() => setEditing(null)}
            />
            {/* Always on the page, because screen readers only announce changes inside it. */}
            <p role="status" className="saved-message">
              {savedMessage}
            </p>
          </div>
          <section>
            <h2>Members</h2>
            <MemberList
              members={group.members}
              busy={busy}
              onAdd={(name) => run(() => api.addMember(groupId, name))}
              onRemove={(member) => run(() => api.removeMember(groupId, member._id))}
            />
          </section>
          <button type="button" className="link danger" onClick={deleteGroup}>
            Delete this group
          </button>
        </aside>
      </div>
    </>
  );
}
