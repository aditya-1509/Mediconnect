import mongoose from 'mongoose';

const MedicineSchema = new mongoose.Schema({
    name: { type: String, required: true, index: true },
    sku: { type: String, unique: true, sparse: true },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true },
    description: { type: String },
    stock: { type: Number, default: 100 },
    image: { type: String },
    rating: { type: Number, default: 4.5 },
    inStock: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Medicine', MedicineSchema);
