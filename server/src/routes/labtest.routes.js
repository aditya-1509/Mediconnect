import express from 'express';
import { getLabTests, createLabTest } from '../controllers/labtest.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', protect, getLabTests);
router.post('/', protect, authorize('DOCTOR', 'ADMIN'), createLabTest);

export default router;
