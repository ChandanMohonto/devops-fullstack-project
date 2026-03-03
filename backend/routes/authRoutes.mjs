import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController.mjs';
import { authenticate } from '../middleware/auth.mjs';

const authRouter = Router();

authRouter.post('/api/auth/register', register);
authRouter.post('/api/auth/login', login);
authRouter.get('/api/auth/me', authenticate, getMe);

export default authRouter;
