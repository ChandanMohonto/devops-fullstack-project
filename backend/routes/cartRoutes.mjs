import { Router } from 'express';
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart } from '../controllers/cartController.mjs';
import { authenticate } from '../middleware/auth.mjs';

const cartRouter = Router();

cartRouter.get('/api/cart', authenticate, getCart);
cartRouter.post('/api/cart/add', authenticate, addToCart);
cartRouter.put('/api/cart/:productId', authenticate, updateCartItem);
cartRouter.delete('/api/cart/:productId', authenticate, removeFromCart);
cartRouter.delete('/api/cart', authenticate, clearCart);

export default cartRouter;
