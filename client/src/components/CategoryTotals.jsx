import { formatMoney } from '../utils/format.js';

// Covers every expense, also when the list below is filtered by category.
// The bars are a visual aid only; the amounts beside them are the answer.
export default function CategoryTotals({ totals, groupTotalPaise }) {
  // Nothing spent yet means nothing worth a heading.
  if (totals.length === 0) return null;

  return (
    <section>
      <h2>Spending by category</h2>
      <ul className="category-totals">
        {totals.map(({ category, totalPaise }) => (
          <li key={category}>
            <span className="category-name">{category}</span>
            <span className="money amount">{formatMoney(totalPaise)}</span>
            <span className="share" aria-hidden="true">
              <span
                className="share-fill"
                style={{ width: `${(totalPaise / groupTotalPaise) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
