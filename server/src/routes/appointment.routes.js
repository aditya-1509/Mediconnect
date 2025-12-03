import express from 'express';
import { getAvailableSlots, getAppointments, createAppointment, updateAppointment } from '../controllers/appointment.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/slots', getAvailableSlots);
router.get('/', protect, getAppointments);
router.post('/', protect, createAppointment);
router.put('/:id', protect, updateAppointment);
router.patch('/:id', protect, updateAppointment);

export default router;
