import Razorpay from 'razorpay';
import crypto from 'crypto';
import asyncHandler from '../utils/asyncHandler.js';
import Order from '../models/Order.js';

const hasRazorpayKeys = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const razorpayInstance = hasRazorpayKeys
  ? new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  })
  : null;

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    res.status(400);
    throw new Error('Order ID is required');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.paymentStatus === 'paid') {
    res.status(400);
    throw new Error('Order already paid');
  }

  const amountInPaise = Math.round(order.costBreakdown.total * 100);

  if (razorpayInstance) {
    const paymentOrder = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `order_${order._id}`,
      notes: {
        student: order.student.toString(),
        xeroxType: order.xeroxType,
      },
    });

    res.json({
      razorpayOrder: paymentOrder,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } else {
    const mockOrderId = `mock_${crypto.randomBytes(8).toString('hex')}`;

    res.json({
      mock: true,
      razorpayOrder: {
        id: mockOrderId,
        amount: amountInPaise,
        currency: 'INR',
        receipt: `order_${order._id}`,
        status: 'created',
      },
      keyId: 'rzp_test_mock',
    });
  }
});

export const confirmPayment = asyncHandler(async (req, res) => {
  const {
    orderId,
    paymentId,
    signature,
    razorpayOrderId,
  } = req.body;

  if (!orderId || !paymentId) {
    res.status(400);
    throw new Error('Order ID and payment ID are required');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (razorpayInstance && signature && razorpayOrderId) {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${paymentId}`)
      .digest('hex');

    if (expectedSignature !== signature) {
      res.status(400);
      throw new Error('Payment signature verification failed');
    }
  }

  order.paymentStatus = 'paid';
  order.paymentId = paymentId;
  await order.save();

  res.json({ order });
});





