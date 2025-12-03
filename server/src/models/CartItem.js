import mongoose from 'mongoose';

const CartItemSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medicine',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        max: 20,
        default: 1
    },
    priceAtAdd: {
        type: Number,
        required: true
    }
}, { timestamps: true });

// Compound unique index to ensure one cart item per product per user
CartItemSchema.index({ user: 1, product: 1 }, { unique: true });

export default mongoose.model('CartItem', CartItemSchema);
