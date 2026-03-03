import 'dotenv/config';

const PORT = process.env.PORT;
const MONGODB_URI = process.env.MONGODB_URI;
const FRONTEND_URL = process.env.FRONTEND_URL;
const JWT_SECRET = process.env.JWT_SECRET || 'shopflow-secret-change-in-prod';

export { MONGODB_URI, PORT, FRONTEND_URL, JWT_SECRET };
