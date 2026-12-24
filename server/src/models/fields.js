import mongoose from 'mongoose';

const ONE_DAY = 24 * 60 * 60 * 1000;
const MAX_AMOUNT = 100_000_000; // Rs 10 lakh, in paise

// Fields that expenses and payments have in common.

export const groupField = {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Group',
  required: true,
  index: true,
};

// Money is stored as whole paise. Decimals like 0.1 + 0.2 do not add up
// exactly in JavaScript, integers do.
export const amountField = {
  type: Number,
  required: [true, 'Amount is required'],
  min: [1, 'Amount must be more than zero'],
  max: [MAX_AMOUNT, 'Amount can be at most Rs 10,00,000'],
  validate: { validator: Number.isInteger, message: 'Amount must be a whole number of paise' },
};

export const dateField = {
  type: Date,
  required: [true, 'Date is required'],
  validate: {
    // The browser sends a plain date, which is read as midnight UTC. Just after
    // midnight in India that is still "tomorrow" in UTC, so allow one extra day.
    validator: (date) => date.getTime() <= Date.now() + ONE_DAY,
    message: 'Date cannot be in the future',
  },
};
