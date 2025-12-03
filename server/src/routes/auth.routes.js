import express from 'express';
import { signup, login, refresh, logout, getMe, updatePassword, deleteAccount } from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.put('/update-password', protect, updatePassword);
router.delete('/delete-account', protect, deleteAccount);
router.get('/me', protect, getMe);

export default router;
