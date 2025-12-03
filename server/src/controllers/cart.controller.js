import CartItem from '../models/CartItem.js';
import Medicine from '../models/Medicine.js';
import mongoose from 'mongoose';

/**
 * Get cart for logged-in user
 * GET /api/pharmacy/cart
 */
export const getCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        const cartItems = await CartItem.find({ user: userId })
            .populate('product', 'name price stock image inStock')
            .sort({ createdAt: -1 });

        // Calculate totals
        let subtotal = 0;
        const items = cartItems.map(item => {
            const itemSubtotal = item.quantity * item.priceAtAdd;
            subtotal += itemSubtotal;

            return {
                cartItemId: item._id,
                productId: item.product._id,
                name: item.product.name,
                price: item.priceAtAdd,
                currentPrice: item.product.price,
                priceChanged: item.priceAtAdd !== item.product.price,
                quantity: item.quantity,
                subtotal: itemSubtotal,
                imageUrl: item.product.image,
                stock: item.product.stock,
                inStock: item.product.inStock
            };
        });

        // Delivery charges: ₹20 for orders < ₹500, free for ≥ ₹500
        const deliveryCharges = subtotal >= 500 ? 0 : 20;
        const total = subtotal + deliveryCharges;

        res.json({
            userId,
            items,
            subtotal,
            deliveryCharges,
            total,
            itemCount: items.length
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * Add item to cart or increment quantity
 * POST /api/pharmacy/cart
 * Body: { productId, quantity }
 */
export const addToCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId, quantity } = req.body;

        // Validate input
        if (!productId || !quantity) {
            return res.status(400).json({ message: 'Product ID and quantity are required' });
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: 'Quantity must be a positive integer' });
        }

        if (quantity > 20) {
            return res.status(400).json({ message: 'Maximum quantity per product is 20' });
        }

        // Check if product exists and has stock
        const product = await Medicine.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (!product.inStock || product.stock < quantity) {
            return res.status(400).json({ 
                message: 'Product out of stock or insufficient stock',
                availableStock: product.stock
            });
        }

        // Check if item already exists in cart
        const existingCartItem = await CartItem.findOne({ user: userId, product: productId });

        if (existingCartItem) {
            // Calculate new quantity and cap at 20
            const newQuantity = Math.min(existingCartItem.quantity + quantity, 20);

            // Check if we have enough stock for new quantity
            if (product.stock < newQuantity) {
                return res.status(400).json({ 
                    message: 'Not enough stock available',
                    availableStock: product.stock,
                    currentCartQuantity: existingCartItem.quantity
                });
            }

            existingCartItem.quantity = newQuantity;
            existingCartItem.priceAtAdd = product.price; // Update to current price
            await existingCartItem.save();

            // Return updated cart
            const cart = await getCartData(userId);
            return res.json(cart);
        } else {
            // Create new cart item
            const cartItem = await CartItem.create({
                user: userId,
                product: productId,
                quantity,
                priceAtAdd: product.price
            });

            // Return updated cart
            const cart = await getCartData(userId);
            return res.status(201).json(cart);
        }
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * Update cart item quantity
 * PUT /api/pharmacy/cart/:cartItemId
 * Body: { quantity }
 */
export const updateCartItem = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { cartItemId } = req.params;
        const { quantity } = req.body;

        // Validate input
        if (!quantity || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: 'Quantity must be a positive integer' });
        }

        if (quantity > 20) {
            return res.status(400).json({ message: 'Maximum quantity per product is 20' });
        }

        // Find cart item
        const cartItem = await CartItem.findOne({ _id: cartItemId, user: userId })
            .populate('product');

        if (!cartItem) {
            return res.status(404).json({ message: 'Cart item not found' });
        }

        // Check stock availability
        if (cartItem.product.stock < quantity) {
            return res.status(400).json({ 
                message: 'Not enough stock available',
                availableStock: cartItem.product.stock
            });
        }

        // Update quantity
        cartItem.quantity = quantity;
        await cartItem.save();

        // Return updated cart
        const cart = await getCartData(userId);
        res.json(cart);
    } catch (error) {
        console.error('Update cart item error:', error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * Remove item from cart
 * DELETE /api/pharmacy/cart/:cartItemId
 */
export const removeCartItem = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { cartItemId } = req.params;

        // Find and delete cart item
        const cartItem = await CartItem.findOneAndDelete({ 
            _id: cartItemId, 
            user: userId 
        });

        if (!cartItem) {
            return res.status(404).json({ message: 'Cart item not found' });
        }

        // Return updated cart
        const cart = await getCartData(userId);
        res.json(cart);
    } catch (error) {
        console.error('Remove cart item error:', error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * Clear entire cart
 * DELETE /api/pharmacy/cart
 */
export const clearCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        await CartItem.deleteMany({ user: userId });

        // Return empty cart
        res.json({
            userId,
            items: [],
            subtotal: 0,
            deliveryCharges: 0,
            total: 0,
            itemCount: 0
        });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * Merge guest cart with user cart on login
 * POST /api/pharmacy/cart/merge
 * Body: { items: [{ productId, quantity }] }
 */
export const mergeGuestCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { items } = req.body;

        if (!Array.isArray(items)) {
            return res.status(400).json({ message: 'Items must be an array' });
        }

        // Process each item
        for (const item of items) {
            const { productId, quantity } = item;

            // Validate item
            if (!productId || !quantity || !Number.isInteger(quantity) || quantity <= 0) {
                continue; // Skip invalid items
            }

            // Check if product exists
            const product = await Medicine.findById(productId);
            if (!product || !product.inStock) {
                continue; // Skip unavailable products
            }

            // Check if item already exists in cart
            const existingCartItem = await CartItem.findOne({ user: userId, product: productId });

            if (existingCartItem) {
                // Increment quantity, cap at 20 and available stock
                const newQuantity = Math.min(
                    existingCartItem.quantity + quantity,
                    20,
                    product.stock
                );
                existingCartItem.quantity = newQuantity;
                existingCartItem.priceAtAdd = product.price;
                await existingCartItem.save();
            } else {
                // Create new cart item, cap at 20 and available stock
                const finalQuantity = Math.min(quantity, 20, product.stock);
                await CartItem.create({
                    user: userId,
                    product: productId,
                    quantity: finalQuantity,
                    priceAtAdd: product.price
                });
            }
        }

        // Return merged cart
        const cart = await getCartData(userId);
        res.json(cart);
    } catch (error) {
        console.error('Merge guest cart error:', error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * Helper function to get formatted cart data
 */
async function getCartData(userId) {
    const cartItems = await CartItem.find({ user: userId })
        .populate('product', 'name price stock image inStock')
        .sort({ createdAt: -1 });

    let subtotal = 0;
    const items = cartItems.map(item => {
        const itemSubtotal = item.quantity * item.priceAtAdd;
        subtotal += itemSubtotal;

        return {
            cartItemId: item._id,
            productId: item.product._id,
            name: item.product.name,
            price: item.priceAtAdd,
            currentPrice: item.product.price,
            priceChanged: item.priceAtAdd !== item.product.price,
            quantity: item.quantity,
            subtotal: itemSubtotal,
            imageUrl: item.product.image,
            stock: item.product.stock,
            inStock: item.product.inStock
        };
    });

    const deliveryCharges = subtotal >= 500 ? 0 : 20;
    const total = subtotal + deliveryCharges;

    return {
        userId,
        items,
        subtotal,
        deliveryCharges,
        total,
        itemCount: items.length
    };
}
