import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import { students, shopOwners, orders } from './seedData.js';
import calculateCost from '../utils/calculateCost.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Order.deleteMany({});

    const studentDocs = await User.insertMany(
      students.map((student) => ({ ...student, role: 'student' })),
    );
    const shopDocs = await User.insertMany(shopOwners);

    const firstStudent = studentDocs[0];

    const orderPayloads = orders.map((order) => {
      const cost = calculateCost({
        xeroxType: order.xeroxType,
        pageCount: order.pageCount,
        doubleSided: order.doubleSided,
      });

      return {
        ...order,
        student: firstStudent._id,
        costBreakdown: cost,
      };
    });

    await Order.insertMany(orderPayloads);

    // eslint-disable-next-line no-console
    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();





