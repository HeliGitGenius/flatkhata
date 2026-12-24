import Expense, { CATEGORIES } from '../models/Expense.js';
import HttpError from '../utils/HttpError.js';

// Pick the fields by hand so a request cannot overwrite things like `group`.
function readExpense(body) {
  const { description, amountPaise, category, paidBy, splitBetween, date } = body;
  return { description, amountPaise, category, paidBy, splitBetween, date };
}

// The schema only checks that these are valid ids. Whether they belong
// to this group has to be checked against the group itself.
function checkMembers(group, expense) {
  const everyone = [expense.paidBy, ...expense.splitBetween];
  if (!everyone.every((id) => group.hasMember(id))) {
    throw new HttpError(400, 'Everyone in an expense must be a member of the group');
  }
}

async function findExpense(req) {
  const expense = await Expense.findOne({ _id: req.params.expenseId, group: req.group._id });
  if (!expense) throw new HttpError(404, 'Expense not found');
  return expense;
}

export async function listExpenses(req, res) {
  const { category } = req.query;
  const filter = { group: req.group._id };

  if (category) {
    if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Unknown category');
    filter.category = category;
  }

  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
}

export async function createExpense(req, res) {
  const expense = new Expense({ ...readExpense(req.body), group: req.group._id });
  await expense.validate();
  checkMembers(req.group, expense);
  await expense.save();
  res.status(201).json(expense);
}

export async function updateExpense(req, res) {
  const expense = await findExpense(req);
  expense.set(readExpense(req.body));
  await expense.validate();
  checkMembers(req.group, expense);
  await expense.save();
  res.json(expense);
}

export async function deleteExpense(req, res) {
  const expense = await findExpense(req);
  await expense.deleteOne();
  res.status(204).end();
}
