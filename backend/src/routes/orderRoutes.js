import { Router } from 'express';
import {
  createOrder,
  getStudentOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
  downloadDocument,
} from '../controllers/orderController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = Router();

router.post(
  '/',
  protect,
  requireRole('student'),
  upload.single('document'),
  createOrder,
);

router.get(
  '/my',
  protect,
  requireRole('student'),
  getStudentOrders,
);

router.get(
  '/',
  protect,
  requireRole('shop'),
  getAllOrders,
);

router.get(
  '/:id',
  protect,
  getOrderById,
);

router.patch(
  '/:id/status',
  protect,
  requireRole('shop'),
  updateOrderStatus,
);

router.get(
  '/:id/document',
  protect,
  requireRole('shop'),
  downloadDocument,
);

export default router;





