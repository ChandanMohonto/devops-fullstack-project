import { Router } from 'express';
import { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController.mjs';
import { authenticate, adminOnly } from '../middleware/auth.mjs';

const productRouter = Router();

productRouter.get('/api/products', getAllProducts);
productRouter.get('/api/products/:id', getProductById);
productRouter.post('/api/products', authenticate, adminOnly, createProduct);
productRouter.put('/api/products/:id', authenticate, adminOnly, updateProduct);
productRouter.delete('/api/products/:id', authenticate, adminOnly, deleteProduct);

export default productRouter;
