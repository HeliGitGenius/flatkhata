import { Router } from 'express';
import * as expenses from '../controllers/expenseController.js';
import * as groups from '../controllers/groupController.js';
import * as payments from '../controllers/paymentController.js';
import { loadGroup } from '../middleware/loadGroup.js';

const router = Router();

router.route('/').get(groups.listGroups).post(groups.createGroup);

router.use('/:groupId', loadGroup);

router.route('/:groupId').get(groups.getGroup).delete(groups.deleteGroup);
router.get('/:groupId/summary', groups.getSummary);

router.post('/:groupId/members', groups.addMember);
router.delete('/:groupId/members/:memberId', groups.removeMember);

router.route('/:groupId/expenses').get(expenses.listExpenses).post(expenses.createExpense);
router
  .route('/:groupId/expenses/:expenseId')
  .put(expenses.updateExpense)
  .delete(expenses.deleteExpense);

router.route('/:groupId/payments').get(payments.listPayments).post(payments.createPayment);
router.delete('/:groupId/payments/:paymentId', payments.deletePayment);

export default router;
