import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  calculateBalances,
  splitEqually,
  suggestSettlements,
  totalsByCategory,
} from '../src/utils/balances.js';

const members = [
  { _id: 'asha', name: 'Asha' },
  { _id: 'riya', name: 'Riya' },
  { _id: 'zoya', name: 'Zoya' },
];

const netOf = (balances) => Object.fromEntries(balances.map((b) => [b.memberId, b.netPaise]));

describe('splitEqually', () => {
  test('gives leftover paise to the first members', () => {
    const shares = splitEqually(10000, ['asha', 'riya', 'zoya']).map((s) => s.sharePaise);
    assert.deepEqual(shares, [3334, 3333, 3333]);
  });

  test('always adds back up to the original amount', () => {
    for (const amount of [1, 2, 99, 100, 12345, 999999]) {
      for (const count of [1, 2, 3, 7, 20]) {
        const ids = Array.from({ length: count }, (_, i) => `m${i}`);
        const total = splitEqually(amount, ids).reduce((sum, s) => sum + s.sharePaise, 0);
        assert.equal(total, amount, `${amount} split between ${count}`);
      }
    }
  });
});

describe('calculateBalances', () => {
  test('payer gets back everything except their own share', () => {
    const expenses = [{ amountPaise: 9000, paidBy: 'asha', splitBetween: ['asha', 'riya', 'zoya'] }];
    assert.deepEqual(netOf(calculateBalances(members, expenses, [])), {
      asha: 6000,
      riya: -3000,
      zoya: -3000,
    });
  });

  test('payer does not have to be part of the split', () => {
    const expenses = [{ amountPaise: 5000, paidBy: 'asha', splitBetween: ['riya'] }];
    assert.deepEqual(netOf(calculateBalances(members, expenses, [])), {
      asha: 5000,
      riya: -5000,
      zoya: 0,
    });
  });

  test('a payment reduces what the sender owes', () => {
    const expenses = [{ amountPaise: 9000, paidBy: 'asha', splitBetween: ['asha', 'riya', 'zoya'] }];
    const payments = [{ from: 'riya', to: 'asha', amountPaise: 3000 }];
    assert.deepEqual(netOf(calculateBalances(members, expenses, payments)), {
      asha: 3000,
      riya: 0,
      zoya: -3000,
    });
  });
});

describe('totalsByCategory', () => {
  const expense = (category, amountPaise) => ({ category, amountPaise });

  test('adds up each category and puts the largest first', () => {
    const expenses = [
      expense('Food', 25000),
      expense('Rent', 100000),
      expense('Food', 15000),
      expense('Travel', 60000),
    ];
    assert.deepEqual(totalsByCategory(expenses), [
      { category: 'Rent', totalPaise: 100000 },
      { category: 'Travel', totalPaise: 60000 },
      { category: 'Food', totalPaise: 40000 },
    ]);
  });

  test('names only the categories that were spent on', () => {
    assert.deepEqual(totalsByCategory([]), []);
    assert.deepEqual(totalsByCategory([expense('Other', 1)]), [{ category: 'Other', totalPaise: 1 }]);
  });

  test('puts equal totals in name order', () => {
    const expenses = [expense('Utilities', 5000), expense('Groceries', 5000)];
    assert.deepEqual(totalsByCategory(expenses).map((row) => row.category), [
      'Groceries',
      'Utilities',
    ]);
  });

  test('the totals add back up to everything that was spent', () => {
    const expenses = [
      expense('Food', 333),
      expense('Rent', 1),
      expense('Food', 12345),
      expense('Groceries', 99999),
      expense('Travel', 7),
    ];
    const totalPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
    const summed = totalsByCategory(expenses).reduce((sum, row) => sum + row.totalPaise, 0);
    assert.equal(summed, totalPaise);
  });
});

describe('suggestSettlements', () => {
  const balance = (memberId, netPaise) => ({ memberId, netPaise });

  test('suggests nothing when everyone is settled', () => {
    assert.deepEqual(suggestSettlements([balance('asha', 0), balance('riya', 0)]), []);
  });

  test('clears every balance in at most n - 1 payments', () => {
    const balances = [
      balance('a', 5000),
      balance('b', 1500),
      balance('c', -2500),
      balance('d', -3999),
      balance('e', -1),
    ];
    const settlements = suggestSettlements(balances);
    assert.ok(settlements.length <= balances.length - 1);

    const left = Object.fromEntries(balances.map((b) => [b.memberId, b.netPaise]));
    for (const { from, to, amountPaise } of settlements) {
      left[from] += amountPaise;
      left[to] -= amountPaise;
    }
    assert.ok(Object.values(left).every((value) => value === 0));
  });
});
