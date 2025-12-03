import express from 'express';
import { getMedicines, createMedicine } from '../controllers/pharmacy.controller.js';
import { 
    getCart, 
    addToCart, 
    updateCartItem, 
    removeCartItem, 
    clearCart,
    mergeGuestCart 
} from '../controllers/cart.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Medicine routes
router.get('/medicines', getMedicines);
router.post('/medicines', protect, authorize('ADMIN'), createMedicine);

// Cart routes (all require authentication)
router.get('/cart', protect, getCart);
router.post('/cart', protect, addToCart);
router.post('/cart/merge', protect, mergeGuestCart);
router.put('/cart/:cartItemId', protect, updateCartItem);
router.delete('/cart/:cartItemId', protect, removeCartItem);
router.delete('/cart', protect, clearCart);

export default router;
