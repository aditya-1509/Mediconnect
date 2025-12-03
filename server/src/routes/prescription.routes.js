import express from 'express';
import { getPrescriptions, getPrescriptionById, createPrescription } from '../controllers/prescription.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', protect, getPrescriptions);
router.get('/:id', protect, getPrescriptionById);
router.post('/', protect, authorize('DOCTOR', 'ADMIN'), createPrescription);

export default router;
