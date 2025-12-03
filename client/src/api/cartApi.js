import axios from './axios';

/**
 * Get cart for logged-in user
 */
export const getCart = async () => {
    const response = await axios.get('/pharmacy/cart');
    return response.data;
};

/**
 * Add item to cart
 * @param {string} productId - Product ID
 * @param {number} quantity - Quantity to add
 */
export const addToCart = async (productId, quantity) => {
    const response = await axios.post('/pharmacy/cart', {
        productId,
        quantity
    });
    return response.data;
};

/**
 * Update cart item quantity
 * @param {string} cartItemId - Cart item ID
 * @param {number} quantity - New quantity
 */
export const updateCartItem = async (cartItemId, quantity) => {
    const response = await axios.put(`/pharmacy/cart/${cartItemId}`, {
        quantity
    });
    return response.data;
};

/**
 * Remove item from cart
 * @param {string} cartItemId - Cart item ID
 */
export const removeCartItem = async (cartItemId) => {
    const response = await axios.delete(`/pharmacy/cart/${cartItemId}`);
    return response.data;
};

/**
 * Clear entire cart
 */
export const clearCart = async () => {
    const response = await axios.delete('/pharmacy/cart');
    return response.data;
};

/**
 * Merge guest cart with user cart
 * @param {Array} items - Array of {productId, quantity}
 */
export const mergeGuestCart = async (items) => {
    const response = await axios.post('/pharmacy/cart/merge', {
        items
    });
    return response.data;
};

// Guest cart localStorage helpers
const GUEST_CART_KEY = 'mediconnect_guest_cart';

export const getGuestCart = () => {
    try {
        const cart = localStorage.getItem(GUEST_CART_KEY);
        return cart ? JSON.parse(cart) : [];
    } catch (error) {
        console.error('Error reading guest cart:', error);
        return [];
    }
};

export const saveGuestCart = (items) => {
    try {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    } catch (error) {
        console.error('Error saving guest cart:', error);
    }
};

export const clearGuestCart = () => {
    try {
        localStorage.removeItem(GUEST_CART_KEY);
    } catch (error) {
        console.error('Error clearing guest cart:', error);
    }
};
