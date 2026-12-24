import mongoose from 'mongoose';
import { amountField, dateField, groupField } from './fields.js';

export const CATEGORIES = ['Rent', 'Groceries', 'Food', 'Utilities', 'Travel', 'Other'];

const expenseSchema = new mongoose.Schema(
  {
    group: groupField,
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [80, 'Description can be at most 80 characters'],
    },
    amountPaise: amountField,
    category: {
      type: String,
      required: [true, 'Choose a category'],
      enum: { values: CATEGORIES, message: '"{VALUE}" is not a valid category' },
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Choose who paid'],
    },
    splitBetween: {
      type: [mongoose.Schema.Types.ObjectId],
      validate: [
        { validator: (ids) => ids.length > 0, message: 'Choose at least one person to split with' },
        {
          validator: (ids) => new Set(ids.map(String)).size === ids.length,
          message: 'The same person is in the split twice',
        },
      ],
    },
    date: dateField,
  },
  { timestamps: true }
);

export default mongoose.model('Expense', expenseSchema);
