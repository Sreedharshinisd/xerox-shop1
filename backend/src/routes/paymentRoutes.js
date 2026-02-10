import { Router } from 'express';
import { createPaymentOrder, confirmPayment } from '../controllers/paymentController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post(
  '/order',
  protect,
  requireRole('student'),
  createPaymentOrder,
);

router.post(
  '/confirm',
  protect,
  requireRole('student'),
  confirmPayment,
);

export default router;





