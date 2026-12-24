import mongoose from 'mongoose';
import { amountField, dateField, groupField } from './fields.js';

// A payment is one member handing money to another to clear a debt.
const paymentSchema = new mongoose.Schema(
  {
    group: groupField,
    from: { type: mongoose.Schema.Types.ObjectId, required: [true, 'Choose who paid'] },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Choose who received the money'],
      validate: {
        validator(to) {
          return String(to) !== String(this.from);
        },
        message: 'A member cannot pay themselves',
      },
    },
    amountPaise: amountField,
    date: dateField,
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
