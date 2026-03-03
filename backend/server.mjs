import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import router from './routes/router.mjs';
import productRouter from './routes/productRoutes.mjs';
import authRouter from './routes/authRoutes.mjs';
import cartRouter from './routes/cartRoutes.mjs';
import orderRouter from './routes/orderRoutes.mjs';
import connectDatabase from './config/db.mjs';
import { PORT, FRONTEND_URL } from './config/utils.mjs';

const port = PORT || 8080;
const app = express();

app.use(express.json());
app.use(cors({ origin: FRONTEND_URL || '*', credentials: true }));

connectDatabase();

app.use(router);
app.use(productRouter);
app.use(authRouter);
app.use(cartRouter);
app.use(orderRouter);

app.listen(port, () => {
  console.log(`ShopFlow backend listening on port ${port}`);
});

export default app;
