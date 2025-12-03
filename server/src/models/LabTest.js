import mongoose from 'mongoose';

const LabTestSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', index: true },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  testName: { type: String, required: true },
  date: { type: Date, default: Date.now, index: true },
  fileUrl: { type: String },
  results: { type: String },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('LabTest', LabTestSchema);
