import { Router } from 'express';
import { registerStudent, registerShop, login, getProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register/student', registerStudent);
router.post('/register/shop', registerShop);
router.post('/login', login);
router.get('/me', protect, getProfile);

export default router;





