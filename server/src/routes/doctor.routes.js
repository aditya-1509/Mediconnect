import express from 'express';
import { getDoctors, getDoctorById } from '../controllers/doctor.controller.js';
import { getDoctorSlots, regenerateSlots } from '../controllers/slot.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', getDoctors);
router.post('/slots/regenerate', protect, authorize('ADMIN'), regenerateSlots); 
router.get('/:id', getDoctorById);
router.get('/:id/slots', getDoctorSlots);

export default router;
