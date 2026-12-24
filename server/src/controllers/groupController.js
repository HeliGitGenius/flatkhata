import Expense from '../models/Expense.js';
import Group from '../models/Group.js';
import Payment from '../models/Payment.js';
import HttpError from '../utils/HttpError.js';
import { calculateBalances, suggestSettlements, totalsByCategory } from '../utils/balances.js';

export async function listGroups(req, res) {
  const groups = await Group.find().sort({ createdAt: -1 });
  res.json(groups);
}

export async function createGroup(req, res) {
  const { name, members } = req.body;
  if (!Array.isArray(members)) throw new HttpError(400, 'Members must be a list of names');

  const group = await Group.create({
    name,
    members: members.map((memberName) => ({ name: memberName })),
  });
  res.status(201).json(group);
}

export function getGroup(req, res) {
  res.json(req.group);
}

export async function deleteGroup(req, res) {
  const { group } = req;

  // The group goes last. If something fails midway the group is still
  // visible and the delete can simply be tried again.
  await Expense.deleteMany({ group: group._id });
  await Payment.deleteMany({ group: group._id });
  await group.deleteOne();
  res.status(204).end();
}

export async function addMember(req, res) {
  const { group } = req;
  group.members.push({ name: req.body.name });
  await group.save();
  res.status(201).json(group);
}

export async function removeMember(req, res) {
  const { group } = req;
  const { memberId } = req.params;
  if (!group.hasMember(memberId)) throw new HttpError(404, 'Member not found');

  const usedInExpense = await Expense.exists({
    group: group._id,
    $or: [{ paidBy: memberId }, { splitBetween: memberId }],
  });
  const usedInPayment = await Payment.exists({
    group: group._id,
    $or: [{ from: memberId }, { to: memberId }],
  });
  if (usedInExpense || usedInPayment) {
    throw new HttpError(409, 'This member is part of an expense or payment and cannot be removed');
  }

  group.members.pull(memberId);
  await group.save();
  res.json(group);
}

// Balances are worked out on every request instead of being stored,
// so they can never go out of step with the expenses.
export async function getSummary(req, res) {
  const { group } = req;
  const [expenses, payments] = await Promise.all([
    Expense.find({ group: group._id }).lean(),
    Payment.find({ group: group._id }).lean(),
  ]);

  const balances = calculateBalances(group.members, expenses, payments);
  res.json({
    totalPaise: expenses.reduce((total, expense) => total + expense.amountPaise, 0),
    balances,
    categoryTotals: totalsByCategory(expenses),
    settlements: suggestSettlements(balances),
  });
}
