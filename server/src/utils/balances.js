// All the money maths lives in this file. The functions only take plain data
// and return plain data, so they can be tested without a database.

/**
 * Splits an amount equally without losing any paise.
 * Rs 100 between 3 people is 33.34 + 33.33 + 33.33, not 33.33 x 3.
 */
export function splitEqually(amountPaise, memberIds) {
  const base = Math.floor(amountPaise / memberIds.length);
  const leftover = amountPaise % memberIds.length;

  return memberIds.map((id, index) => ({
    memberId: String(id),
    sharePaise: index < leftover ? base + 1 : base,
  }));
}

/**
 * Works out where every member stands.
 * A positive net means the member gets money back, negative means they owe.
 */
export function calculateBalances(members, expenses, payments) {
  const balances = new Map();
  for (const member of members) {
    balances.set(String(member._id), {
      memberId: String(member._id),
      name: member.name,
      paidPaise: 0,
      sharePaise: 0,
      netPaise: 0,
    });
  }

  for (const expense of expenses) {
    const payer = balances.get(String(expense.paidBy));
    payer.paidPaise += expense.amountPaise;
    payer.netPaise += expense.amountPaise;

    for (const { memberId, sharePaise } of splitEqually(expense.amountPaise, expense.splitBetween)) {
      const member = balances.get(memberId);
      member.sharePaise += sharePaise;
      member.netPaise -= sharePaise;
    }
  }

  for (const payment of payments) {
    balances.get(String(payment.from)).netPaise += payment.amountPaise;
    balances.get(String(payment.to)).netPaise -= payment.amountPaise;
  }

  return [...balances.values()];
}

/**
 * Adds up what was spent in each category, largest first.
 *
 * Only categories that were actually used show up. Nothing needs to be left
 * out: an expense is at least one paisa, so a category that reaches the map
 * can never add up to nothing, and an unused one never reaches it.
 */
export function totalsByCategory(expenses) {
  const totals = new Map();
  for (const expense of expenses) {
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amountPaise);
  }

  return [...totals]
    .map(([category, totalPaise]) => ({ category, totalPaise }))
    // Equal totals go in name order, so the list never reshuffles on reload.
    .sort((a, b) => b.totalPaise - a.totalPaise || a.category.localeCompare(b.category));
}

/**
 * Suggests who should pay whom so that everyone ends up at zero.
 *
 * Greedy approach: match the person who owes the most with the person who is
 * owed the most, settle as much as possible, repeat. Every step brings at least
 * one person to zero, so n people never need more than n - 1 payments.
 */
export function suggestSettlements(balances) {
  const debtors = balances
    .filter((balance) => balance.netPaise < 0)
    .map((balance) => ({ id: balance.memberId, left: -balance.netPaise }));
  const creditors = balances
    .filter((balance) => balance.netPaise > 0)
    .map((balance) => ({ id: balance.memberId, left: balance.netPaise }));

  const largestFirst = (a, b) => b.left - a.left;
  const settlements = [];

  while (debtors.length > 0 && creditors.length > 0) {
    debtors.sort(largestFirst);
    creditors.sort(largestFirst);

    const debtor = debtors[0];
    const creditor = creditors[0];
    const amountPaise = Math.min(debtor.left, creditor.left);

    settlements.push({ from: debtor.id, to: creditor.id, amountPaise });

    debtor.left -= amountPaise;
    creditor.left -= amountPaise;
    if (debtor.left === 0) debtors.shift();
    if (creditor.left === 0) creditors.shift();
  }

  return settlements;
}
