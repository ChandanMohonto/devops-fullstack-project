import { Router } from 'express';
import { createOrder, getMyOrders, getOrderById } from '../controllers/orderController.mjs';
import { authenticate } from '../middleware/auth.mjs';

const orderRouter = Router();

orderRouter.post('/api/orders', authenticate, createOrder);
orderRouter.get('/api/orders', authenticate, getMyOrders);
orderRouter.get('/api/orders/:id', authenticate, getOrderById);

export default orderRouter;
