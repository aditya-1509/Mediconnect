import mongoose from 'mongoose';

const SlotItemSchema = new mongoose.Schema({
    time: { type: String, required: true },
    available: { type: Boolean, default: true }
}, { _id: false });

const DoctorSlotSchema = new mongoose.Schema({
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    date: { type: Date, required: true, index: true },
    morning: [SlotItemSchema],
    afternoon: [SlotItemSchema],
    evening: [SlotItemSchema]
}, { timestamps: true });

DoctorSlotSchema.index({ doctorId: 1, date: 1 }, { unique: true });

export default mongoose.model('DoctorSlot', DoctorSlotSchema);
