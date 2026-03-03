import { Router } from 'express';

const router = Router();

router.get('/_status', (req, res) => res.json({ status: 'ok', service: 'shopflow-backend' }));
router.get('/health', (req, res) => res.json({ status: 'healthy', timestamp: new Date() }));

export default router;
