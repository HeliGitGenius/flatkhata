import Payment from '../models/Payment.js';
import HttpError from '../utils/HttpError.js';

export async function listPayments(req, res) {
  const payments = await Payment.find({ group: req.group._id }).sort({ date: -1, createdAt: -1 });
  res.json(payments);
}

export async function createPayment(req, res) {
  const { from, to, amountPaise, date } = req.body;
  const payment = new Payment({ from, to, amountPaise, date, group: req.group._id });
  await payment.validate();

  if (!req.group.hasMember(from) || !req.group.hasMember(to)) {
    throw new HttpError(400, 'Both people must be members of the group');
  }

  await payment.save();
  res.status(201).json(payment);
}

export async function deletePayment(req, res) {
  const payment = await Payment.findOneAndDelete({
    _id: req.params.paymentId,
    group: req.group._id,
  });
  if (!payment) throw new HttpError(404, 'Payment not found');
  res.status(204).end();
}
