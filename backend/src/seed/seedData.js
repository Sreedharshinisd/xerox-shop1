export const students = [
  {
    name: 'Ananya Sharma',
    email: 'ananya@example.com',
    password: 'Password123!',
    department: 'Computer Science',
    registerNumber: 'CSE2023001',
    phone: '9876543210',
  },
  {
    name: 'Rahul Verma',
    email: 'rahul@example.com',
    password: 'Password123!',
    department: 'Mechanical Engineering',
    registerNumber: 'ME2023123',
    phone: '9123456780',
  },
];

export const shopOwners = [
  {
    name: 'Campus Xerox Center',
    email: 'shop@example.com',
    password: 'Shop@123',
    role: 'shop',
  },
];

export const orders = [
  {
    xeroxType: 'black_white',
    pageCount: 40,
    doubleSided: true,
    pickupDateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    documentSource: 'codetantra',
    codeTantraCredentials: {
      email: 'ananya.codetantra@example.com',
      password: 'ctpassword',
    },
    costBreakdown: {
      subtotal: 10,
      gst: 1.8,
      total: 11.8,
    },
    status: 'Processing',
    paymentStatus: 'paid',
    paymentId: 'pay_mock_1',
  },
];





