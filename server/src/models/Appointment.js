import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: Date, required: true, index: true },
  time: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['BOOKED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'], 
    default: 'BOOKED',
    index: true
  },
  notes: { type: String },
  idempotencyKey: { type: String, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

AppointmentSchema.index({ doctorId: 1, date: 1, time: 1, status: 1 }, { 
  unique: true,
  partialFilterExpression: { status: { $in: ['BOOKED', 'CONFIRMED'] } }
});

export default mongoose.model('Appointment', AppointmentSchema);
