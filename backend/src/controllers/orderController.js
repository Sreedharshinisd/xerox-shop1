import path from 'path';
import { fileURLToPath } from 'url';
import asyncHandler from '../utils/asyncHandler.js';
import Order from '../models/Order.js';
import calculateCost from '../utils/calculateCost.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createOrder = asyncHandler(async (req, res) => {
  const {
    xeroxType,
    pageCount,
    doubleSided,
    pickupDateTime,
    documentSource,
    codeTantraEmail,
    codeTantraPassword,
  } = req.body;

  if (!xeroxType || !pageCount || !pickupDateTime || !documentSource) {
    res.status(400);
    throw new Error('Missing required order information');
  }

  if (documentSource === 'upload' && !req.file) {
    res.status(400);
    throw new Error('Document upload is required');
  }

  if (documentSource === 'codetantra' && (!codeTantraEmail || !codeTantraPassword)) {
    res.status(400);
    throw new Error('CodeTantra credentials are required');
  }

  const cost = calculateCost({
    xeroxType,
    pageCount: Number(pageCount),
    doubleSided: doubleSided === 'true' || doubleSided === true,
  });

  const order = await Order.create({
    student: req.user._id,
    xeroxType,
    pageCount: Number(pageCount),
    doubleSided: doubleSided === 'true' || doubleSided === true,
    pickupDateTime: new Date(pickupDateTime),
    documentSource,
    codeTantraCredentials: documentSource === 'codetantra'
      ? { email: codeTantraEmail, password: codeTantraPassword }
      : undefined,
    document: req.file
      ? {
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
      }
      : undefined,
    costBreakdown: {
      subtotal: cost.subtotal,
      gst: cost.gst,
      total: cost.total,
    },
  });

  res.status(201).json({ order });
});

export const getStudentOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ student: req.user._id })
    .sort({ createdAt: -1 });
  res.json({ orders });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, date } = req.query;

  const query = {};
  if (status) {
    query.status = status;
  }
  if (date) {
    const selectedDate = new Date(date);
    const nextDay = new Date(selectedDate);
    nextDay.setDate(selectedDate.getDate() + 1);
    query.pickupDateTime = { $gte: selectedDate, $lt: nextDay };
  }

  const orders = await Order.find(query)
    .populate('student', 'name registerNumber department phone')
    .sort({ pickupDateTime: 1 });

  res.json({ orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Processing', 'Ready', 'Completed'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  const order = await Order.findById(id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = status;
  await order.save();

  res.json({ order });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id).populate('student', 'name registerNumber department phone');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  res.json({ order });
});

export const downloadDocument = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id);

  if (!order || !order.document?.url) {
    res.status(404);
    throw new Error('Document not found');
  }

  const filePath = path.join(__dirname, '..', '..', 'uploads', order.document.filename);
  res.download(filePath, order.document.originalName);
});

