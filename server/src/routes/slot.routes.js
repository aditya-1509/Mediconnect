import express from 'express';
import { getDoctorSlots, regenerateSlots } from '../controllers/slot.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/:id/slots', getDoctorSlots);
router.post('/regenerate', protect, authorize('ADMIN'), regenerateSlots);

export default router;
