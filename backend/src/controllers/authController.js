import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';
import User from '../models/User.js';

const buildUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  registerNumber: user.registerNumber,
  phone: user.phone,
  createdAt: user.createdAt,
});

export const registerStudent = asyncHandler(async (req, res) => {
  const {
    name, email, password, department, registerNumber, phone,
  } = req.body;

  if (!name || !email || !password || !department || !registerNumber || !phone) {
    res.status(400);
    throw new Error('All fields are required');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(409);
    throw new Error('Email already registered');
  }

  const user = await User.create({
    name,
    email,
    password,
    department,
    registerNumber,
    phone,
    role: 'student',
  });

  const token = generateToken(user);

  res.status(201).json({
    token,
    user: buildUserResponse(user),
  });
});

export const registerShop = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(409);
    throw new Error('Email already registered');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'shop',
  });

  const token = generateToken(user);

  res.status(201).json({
    token,
    user: buildUserResponse(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  const token = generateToken(user);

  res.json({
    token,
    user: buildUserResponse(user),
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ user: buildUserResponse(req.user) });
});





