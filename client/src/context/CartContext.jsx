import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import * as cartApi from '../api/cartApi';
import { toast } from 'react-hot-toast';
import { debounce } from 'lodash';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState({
        items: [],
        subtotal: 0,
        deliveryCharges: 0,
        total: 0,
        itemCount: 0
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [processingItems, setProcessingItems] = useState(new Set());

    // Fetch cart from server for logged-in users
    const fetchCart = useCallback(async () => {
        if (!user) {
            // For guest users, load from localStorage
            loadGuestCart();
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const data = await cartApi.getCart();
            setCart(data);
        } catch (err) {
            console.error('Error fetching cart:', err);
            setError(err.response?.data?.message || 'Failed to load cart');
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Helper to calculate totals
    const calculateCartTotals = (items) => {
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryCharges = subtotal >= 500 ? 0 : 20;
        return {
            items,
            subtotal,
            deliveryCharges,
            total: subtotal + deliveryCharges,
            itemCount: items.length
        };
    };

    // Load guest cart from localStorage
    const loadGuestCart = () => {
        const guestItems = cartApi.getGuestCart();
        const formattedItems = guestItems.map(item => ({
            ...item,
            cartItemId: item.productId,
            subtotal: item.price * item.quantity
        }));
        setCart(calculateCartTotals(formattedItems));
    };

    // Add item to cart
    const addToCart = async (product, quantity = 1) => {
        if (!user) {
            addToGuestCart(product, quantity);
            return;
        }

        // Prevent adding if already processing this product
        if (processingItems.has(product._id)) return;

        try {
            setProcessingItems(prev => new Set(prev).add(product._id));
            const toastId = toast.loading('Adding to cart...');

            const data = await cartApi.addToCart(product._id, quantity);
            console.log('addToCart response:', data);
            setCart(data);

            toast.success(`Added ${product.name} to cart`, { id: toastId });
        } catch (err) {
            console.error('Error adding to cart:', err);
            toast.error(err.response?.data?.message || 'Failed to add item to cart');
        } finally {
            setProcessingItems(prev => {
                const next = new Set(prev);
                next.delete(product._id);
                return next;
            });
        }
    };

    // Add to guest cart
    const addToGuestCart = (product, quantity) => {
        const guestItems = cartApi.getGuestCart();
        const existingIndex = guestItems.findIndex(item => item.productId === product._id);

        if (existingIndex >= 0) {
            guestItems[existingIndex].quantity = Math.min(guestItems[existingIndex].quantity + quantity, 20);
        } else {
            guestItems.push({
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: Math.min(quantity, 20),
                imageUrl: product.image
            });
        }

        cartApi.saveGuestCart(guestItems);
        loadGuestCart();
        toast.success(`Added ${product.name} to cart`);
    };

    // Debounced update function
    const debouncedUpdate = useRef(
        debounce(async (cartItemId, quantity, onSuccess, onError) => {
            try {
                const data = await cartApi.updateCartItem(cartItemId, quantity);
                onSuccess(data);
            } catch (err) {
                onError(err);
            }
        }, 500)
    ).current;

    // Update cart item quantity
    const updateQuantity = async (cartItemId, quantity) => {
        if (!user) {
            updateGuestQuantity(cartItemId, quantity);
            return;
        }

        // Guard against temporary items or invalid IDs
        if (!cartItemId || (typeof cartItemId === 'string' && cartItemId.startsWith('temp-'))) {
            toast.loading('Please wait, syncing with server...');
            return;
        }

        // Optimistic update for UI responsiveness
        const originalCart = { ...cart };
        const updatedItems = cart.items.map(item =>
            item.cartItemId === cartItemId
                ? { ...item, quantity, subtotal: item.price * quantity }
                : item
        );
        setCart(calculateCartTotals(updatedItems));

        // Call debounced API
        debouncedUpdate(
            cartItemId,
            quantity,
            (data) => {
                // Success: sync with server state
                setCart(data);
            },
            (err) => {
                // Error: rollback
                console.error('Error updating quantity:', err);
                setCart(originalCart);
                toast.error(err.response?.data?.message || 'Failed to update quantity');
            }
        );
    };

    // Update guest cart quantity
    const updateGuestQuantity = (productId, quantity) => {
        const guestItems = cartApi.getGuestCart();
        const itemIndex = guestItems.findIndex(item => item.productId === productId);

        if (itemIndex >= 0) {
            if (quantity <= 0) {
                guestItems.splice(itemIndex, 1);
            } else {
                guestItems[itemIndex].quantity = Math.min(quantity, 20);
            }
            cartApi.saveGuestCart(guestItems);
            loadGuestCart();
        }
    };

    // Remove item from cart
    const removeItem = async (cartItemId) => {
        if (!user) {
            removeGuestItem(cartItemId);
            return;
        }

        if (!cartItemId || (typeof cartItemId === 'string' && cartItemId.startsWith('temp-'))) {
            return;
        }

        try {
            const toastId = toast.loading('Removing item...');
            const data = await cartApi.removeCartItem(cartItemId);
            setCart(data);
            toast.success('Item removed', { id: toastId });
        } catch (err) {
            console.error('Error removing item:', err);
            toast.error('Failed to remove item');
            fetchCart(); // Sync on error
        }
    };

    // Remove guest cart item
    const removeGuestItem = (productId) => {
        const guestItems = cartApi.getGuestCart();
        const filteredItems = guestItems.filter(item => item.productId !== productId);
        cartApi.saveGuestCart(filteredItems);
        loadGuestCart();
        toast.success('Item removed from cart');
    };

    // Clear cart
    const clearCartItems = async () => {
        if (!user) {
            cartApi.clearGuestCart();
            loadGuestCart();
            toast.success('Cart cleared');
            return;
        }

        try {
            const data = await cartApi.clearCart();
            setCart(data);
            toast.success('Cart cleared');
        } catch (err) {
            console.error('Error clearing cart:', err);
            toast.error('Failed to clear cart');
        }
    };

    // Merge guest cart on login
    const mergeCart = async () => {
        const guestItems = cartApi.getGuestCart();
        if (guestItems.length === 0) return;

        try {
            const data = await cartApi.mergeGuestCart(guestItems);
            setCart(data);
            cartApi.clearGuestCart();
            toast.success('Cart items merged successfully');
        } catch (err) {
            console.error('Error merging cart:', err);
            toast.error('Failed to merge cart items');
        }
    };

    // Initialize cart
    useEffect(() => {
        const initializeCart = async () => {
            if (!user) {
                loadGuestCart();
                return;
            }

            // User logged in
            const guestItems = cartApi.getGuestCart();
            if (guestItems.length > 0) {
                console.log('User logged in with guest cart, merging...', guestItems);
                await mergeCart();
            } else {
                fetchCart();
            }
        };

        initializeCart();
    }, [user, fetchCart]);

    const value = {
        cart,
        loading,
        error,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart: clearCartItems,
        mergeCart,
        processingItems // Exposed for UI loading states
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};
