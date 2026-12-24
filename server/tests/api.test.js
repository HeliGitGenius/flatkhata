import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Expense from '../src/models/Expense.js';
import Group from '../src/models/Group.js';
import Payment from '../src/models/Payment.js';

// These tests use a throwaway MongoDB, never the one in .env.
let mongo;
let group;
let asha;
let riya;
let zoya;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

beforeEach(async () => {
  await Promise.all([Group.deleteMany(), Expense.deleteMany(), Payment.deleteMany()]);
  const res = await request(app)
    .post('/api/groups')
    .send({ name: 'Flat 302', members: ['Asha', 'Riya', 'Zoya'] });
  group = res.body;
  [asha, riya, zoya] = group.members.map((member) => member._id);
});

const url = (path = '') => `/api/groups/${group._id}${path}`;

const expenseBody = (changes = {}) => ({
  description: 'Gas cylinder',
  amountPaise: 90000,
  category: 'Utilities',
  paidBy: asha,
  splitBetween: [asha, riya, zoya],
  date: '2026-01-15',
  ...changes,
});

const addExpense = (changes) => request(app).post(url('/expenses')).send(expenseBody(changes));

describe('groups', () => {
  test('are created with their members and can be read back', async () => {
    const res = await request(app).get(url()).expect(200);
    assert.equal(res.body.name, 'Flat 302');
    assert.deepEqual(res.body.members.map((m) => m.name), ['Asha', 'Riya', 'Zoya']);
  });

  const badGroups = [
    ['no name', { members: ['A', 'B'] }, /name is required/],
    ['one member', { name: 'Solo', members: ['A'] }, /at least 2/],
    ['repeated names', { name: 'Twins', members: ['Asha', 'asha '] }, /same name/],
    ['members not a list', { name: 'Odd', members: 'Asha' }, /list of names/],
    ['a member that is not text', { name: 'Odd', members: [{ $gt: '' }, 'B'] }, /Invalid value/],
  ];
  for (const [label, body, message] of badGroups) {
    test(`are rejected with ${label}`, async () => {
      const res = await request(app).post('/api/groups').send(body).expect(400);
      assert.match(res.body.message, message);
    });
  }

  test('return 404 when missing and 400 when the id is malformed', async () => {
    await request(app).get(`/api/groups/${new mongoose.Types.ObjectId()}`).expect(404);
    await request(app).get('/api/groups/not-an-id').expect(400);
  });

  test('take their expenses and payments with them when deleted', async () => {
    await addExpense().expect(201);
    await request(app).delete(url()).expect(204);
    assert.equal(await Expense.countDocuments(), 0);
    await request(app).get(url()).expect(404);
  });
});

describe('members', () => {
  test('can be added, but not with a name that is taken', async () => {
    const res = await request(app).post(url('/members')).send({ name: 'Meera' }).expect(201);
    assert.equal(res.body.members.length, 4);
    await request(app).post(url('/members')).send({ name: 'ASHA' }).expect(400);
  });

  test('cannot be removed while an expense uses them', async () => {
    await addExpense({ splitBetween: [asha, riya] }).expect(201);
    await request(app).delete(url(`/members/${riya}`)).expect(409);
    await request(app).delete(url(`/members/${zoya}`)).expect(200);
  });

  test('cannot be removed while a payment uses them', async () => {
    await request(app)
      .post(url('/payments'))
      .send({ from: riya, to: asha, amountPaise: 30000, date: '2026-01-20' })
      .expect(201);

    // Both ends of the payment are held, the member outside it is not.
    await request(app).delete(url(`/members/${riya}`)).expect(409);
    await request(app).delete(url(`/members/${asha}`)).expect(409);
    await request(app).delete(url(`/members/${zoya}`)).expect(200);
  });
});

describe('expenses', () => {
  test('are saved in the database', async () => {
    const res = await addExpense().expect(201);
    const saved = await Expense.findById(res.body._id);
    assert.equal(saved.amountPaise, 90000);
    assert.equal(saved.description, 'Gas cylinder');
  });

  const badExpenses = [
    ['zero amount', { amountPaise: 0 }, /more than zero/],
    ['fractional paise', { amountPaise: 10.5 }, /whole number/],
    ['text amount', { amountPaise: 'lots' }, /Invalid value/],
    ['blank description', { description: '   ' }, /Description is required/],
    ['no category', { category: undefined }, /Choose a category/],
    ['unknown category', { category: 'Gold' }, /not a valid category/],
    ['nobody in the split', { splitBetween: [] }, /at least one person/],
    ['future date', { date: '2999-01-01' }, /future/],
    ['no payer', { paidBy: undefined }, /who paid/],
    ['an outsider', { paidBy: new mongoose.Types.ObjectId() }, /member of the group/],
  ];
  for (const [label, changes, message] of badExpenses) {
    test(`are rejected with ${label}`, async () => {
      const res = await addExpense(changes).expect(400);
      assert.match(res.body.message, message);
      assert.equal(await Expense.countDocuments(), 0);
    });
  }

  test('reject the same person twice in a split', async () => {
    const res = await addExpense({ splitBetween: [riya, riya] }).expect(400);
    assert.match(res.body.message, /twice/);
  });

  test('can be edited and deleted', async () => {
    const { body } = await addExpense();
    const edited = await request(app)
      .put(url(`/expenses/${body._id}`))
      .send(expenseBody({ amountPaise: 60000 }))
      .expect(200);
    assert.equal(edited.body.amountPaise, 60000);

    await request(app).delete(url(`/expenses/${body._id}`)).expect(204);
    await request(app).delete(url(`/expenses/${body._id}`)).expect(404);
  });

  const badEdits = [
    ['zero amount', { amountPaise: 0 }, /more than zero/],
    ['a blank description', { description: '   ' }, /Description is required/],
    ['a text amount', { amountPaise: 'lots' }, /Invalid value/],
  ];
  for (const [label, changes, message] of badEdits) {
    test(`keep what was saved when an edit has ${label}`, async () => {
      const { body } = await addExpense();
      const res = await request(app)
        .put(url(`/expenses/${body._id}`))
        .send(expenseBody(changes))
        .expect(400);
      assert.match(res.body.message, message);

      const saved = await Expense.findById(body._id);
      assert.equal(saved.amountPaise, 90000);
      assert.equal(saved.description, 'Gas cylinder');
    });
  }

  test('cannot be edited to have an outsider as the payer', async () => {
    const { body } = await addExpense();
    const res = await request(app)
      .put(url(`/expenses/${body._id}`))
      .send(expenseBody({ paidBy: new mongoose.Types.ObjectId() }))
      .expect(400);
    assert.match(res.body.message, /member of the group/);

    const saved = await Expense.findById(body._id);
    assert.equal(String(saved.paidBy), asha);
  });

  test('cannot be moved to another group through the request body', async () => {
    const res = await addExpense({ group: new mongoose.Types.ObjectId() }).expect(201);
    assert.equal(res.body.group, group._id);
  });

  test('cannot be reached through another group', async () => {
    const { body } = await addExpense();
    const other = await request(app).post('/api/groups').send({ name: 'Other', members: ['X', 'Y'] });
    await request(app).delete(`/api/groups/${other.body._id}/expenses/${body._id}`).expect(404);
  });

  test('can be filtered by category', async () => {
    await addExpense();
    await addExpense({ category: 'Food', description: 'Pizza' });
    const res = await request(app).get(url('/expenses?category=Food')).expect(200);
    assert.deepEqual(res.body.map((e) => e.description), ['Pizza']);
    await request(app).get(url('/expenses?category=Gold')).expect(400);
  });
});

describe('the summary', () => {
  test('reports what each category was spent on, largest first', async () => {
    await addExpense({ category: 'Food', amountPaise: 20000, description: 'Pizza' });
    await addExpense({ category: 'Rent', amountPaise: 150000, description: 'June rent' });
    await addExpense({ category: 'Food', amountPaise: 5001, description: 'Chai' });

    const res = await request(app).get(url('/summary')).expect(200);
    assert.deepEqual(res.body.categoryTotals, [
      { category: 'Rent', totalPaise: 150000 },
      { category: 'Food', totalPaise: 25001 },
    ]);

    const summed = res.body.categoryTotals.reduce((sum, row) => sum + row.totalPaise, 0);
    assert.equal(summed, res.body.totalPaise);
  });

  test('has no categories before anything is spent', async () => {
    const res = await request(app).get(url('/summary')).expect(200);
    assert.deepEqual(res.body.categoryTotals, []);
    assert.equal(res.body.totalPaise, 0);
  });
});

describe('settling up', () => {
  test('paying the suggested amounts brings everyone to zero', async () => {
    await addExpense({ amountPaise: 10000 });
    await addExpense({ amountPaise: 4501, paidBy: riya, splitBetween: [riya, zoya] });

    const before = await request(app).get(url('/summary')).expect(200);
    assert.equal(before.body.totalPaise, 14501);
    assert.ok(before.body.settlements.length > 0);

    for (const settlement of before.body.settlements) {
      await request(app)
        .post(url('/payments'))
        .send({ ...settlement, date: '2026-01-20' })
        .expect(201);
    }

    const after = await request(app).get(url('/summary')).expect(200);
    assert.ok(after.body.balances.every((balance) => balance.netPaise === 0));
    assert.deepEqual(after.body.settlements, []);
  });

  test('a member cannot pay themselves', async () => {
    const res = await request(app)
      .post(url('/payments'))
      .send({ from: asha, to: asha, amountPaise: 100, date: '2026-01-20' })
      .expect(400);
    assert.match(res.body.message, /pay themselves/);
  });

  test('a payment needs both people to be in the group', async () => {
    const outsider = new mongoose.Types.ObjectId();
    const sides = [
      { from: outsider, to: asha },
      { from: asha, to: outsider },
    ];

    for (const side of sides) {
      const res = await request(app)
        .post(url('/payments'))
        .send({ ...side, amountPaise: 30000, date: '2026-01-20' })
        .expect(400);
      assert.match(res.body.message, /members of the group/);
    }

    assert.equal(await Payment.countDocuments(), 0);
  });

  test('deleting a payment brings the debt back', async () => {
    await addExpense();
    const { body } = await request(app)
      .post(url('/payments'))
      .send({ from: riya, to: asha, amountPaise: 30000, date: '2026-01-20' });
    await request(app).delete(url(`/payments/${body._id}`)).expect(204);

    const res = await request(app).get(url('/summary'));
    assert.equal(res.body.balances.find((b) => b.memberId === riya).netPaise, -30000);
  });
});

describe('bad requests', () => {
  test('broken JSON gets a 400', async () => {
    const res = await request(app)
      .post('/api/groups')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);
    assert.match(res.body.message, /not valid JSON/);
  });

  test('a missing body gets a 400, not a crash', async () => {
    await request(app).post('/api/groups').expect(400);
  });

  test('an unknown route gets a JSON 404', async () => {
    const res = await request(app).get('/api/nope').expect(404);
    assert.match(res.body.message, /No route/);
  });
});
