// Adds one sample group so there is something to look at. Run with: npm run seed
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import Expense from '../src/models/Expense.js';
import Group from '../src/models/Group.js';
import Payment from '../src/models/Payment.js';

const ONE_DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(Date.now() - days * ONE_DAY);

await connectDB(process.env.MONGODB_URI);

const group = await Group.create({
  name: 'Matunga flat',
  members: [{ name: 'Asha' }, { name: 'Meera' }, { name: 'Riya' }, { name: 'Zoya' }],
});
const [asha, meera, riya, zoya] = group.members.map((member) => member._id);
const everyone = [asha, meera, riya, zoya];

await Expense.create([
  { group, description: 'December rent', amountPaise: 3600000, category: 'Rent', paidBy: asha, splitBetween: everyone, date: daysAgo(20) },
  { group, description: 'Electricity bill', amountPaise: 184750, category: 'Utilities', paidBy: meera, splitBetween: everyone, date: daysAgo(12) },
  { group, description: 'Vegetables and milk', amountPaise: 64000, category: 'Groceries', paidBy: riya, splitBetween: [asha, meera, riya], date: daysAgo(6) },
  { group, description: 'Sunday biryani', amountPaise: 112000, category: 'Food', paidBy: zoya, splitBetween: everyone, date: daysAgo(3) },
]);
await Payment.create({ group, from: meera, to: asha, amountPaise: 600000, date: daysAgo(2) });

console.log(`Added sample group "${group.name}"`);
await mongoose.disconnect();
