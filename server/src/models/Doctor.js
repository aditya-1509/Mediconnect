import mongoose from 'mongoose';

const DoctorSchema = new mongoose.Schema({
  name: { type: String, required: true, index: 'text' },
  specialization: { type: String, required: true, index: true },
  rating: { type: Number, default: 0, index: true },
  profilePhoto: { type: String },
  experienceYears: { type: Number, default: 0 },
  about: { type: String },
  fees: { type: Number, required: true },
  availability: {
    days: [{ type: String }],
    startTime: { type: String },
    endTime: { type: String }
  }
}, { timestamps: true });

export default mongoose.model('Doctor', DoctorSchema);
