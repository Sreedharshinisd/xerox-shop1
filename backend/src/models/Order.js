import mongoose from 'mongoose';

const codeTantraSchema = new mongoose.Schema(
  {
    email: { type: String, trim: true },
    password: { type: String, trim: true },
  },
  { _id: false },
);

const fileSchema = new mongoose.Schema(
  {
    url: { type: String },
    filename: { type: String },
    originalName: { type: String },
    mimetype: { type: String },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    xeroxType: {
      type: String,
      enum: ['black_white', 'color'],
      required: true,
    },
    pageCount: {
      type: Number,
      required: true,
      min: 1,
    },
    doubleSided: {
      type: Boolean,
      default: false,
    },
    pickupDateTime: {
      type: Date,
      required: true,
    },
    documentSource: {
      type: String,
      enum: ['upload', 'codetantra'],
      required: true,
    },
    codeTantraCredentials: codeTantraSchema,
    document: fileSchema,
    costBreakdown: {
      subtotal: { type: Number, required: true },
      gst: { type: Number, required: true },
      total: { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ['Placed', 'Processing', 'Ready', 'Completed'],
      default: 'Placed',
    },
    paymentId: {
      type: String,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

const Order = mongoose.model('Order', orderSchema);

export default Order;

