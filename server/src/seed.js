import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../../.env') });

import User from './models/User.js';
import Doctor from './models/Doctor.js';
import Department from './models/Department.js';
import Medicine from './models/Medicine.js';
import Appointment from './models/Appointment.js';
import Prescription from './models/Prescription.js';
import LabTest from './models/LabTest.js';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        await User.deleteMany({});
        await Doctor.deleteMany({});
        await Department.deleteMany({});
        await Medicine.deleteMany({});
        await Appointment.deleteMany({});
        await Prescription.deleteMany({});
        await LabTest.deleteMany({});

        console.log('Cleared existing data');

        const hashedPassword = await bcrypt.hash('password123', 12);

        const patients = await User.create([
            {
                name: 'Jane Doe',
                email: 'jane@example.com',
                phone: '9876543210',
                password: hashedPassword,
                role: 'PATIENT'
            },
            {
                name: 'John Smith',
                email: 'john@example.com',
                phone: '9876543211',
                password: hashedPassword,
                role: 'PATIENT'
            }
        ]);

        console.log('Created patients');

        const departments = await Department.create([
            { name: 'Cardiology', icon: '❤️', description: 'Heart and cardiovascular care' },
            { name: 'Dermatology', icon: '🔬', description: 'Skin and cosmetic treatments' },
            { name: 'Neurology', icon: '🧠', description: 'Brain and nervous system' },
            { name: 'Pediatrics', icon: '👶', description: 'Children healthcare' },
            { name: 'Orthopedics', icon: '🦴', description: 'Bone and joint care' },
            { name: 'General Medicine', icon: '🏥', description: 'Primary healthcare' },
            { name: 'Psychiatry', icon: '🧘', description: 'Mental health services' },
            { name: 'Ophthalmology', icon: '👁️', description: 'Eye care services' }
        ]);

        console.log('Created departments');

        const doctors = await Doctor.create([
            {
                name: 'Dr. Elan Marson',
                specialization: 'Cardiology',
                rating: 4.8,
                profilePhoto: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
                experienceYears: 15,
                about: 'Dr. Elan Marson is a senior consultant cardiologist with expertise in interventional cardiology and heart disease management.',
                fees: 1500,
                availability: {
                    days: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
                    startTime: '09:00',
                    endTime: '17:00'
                }
            },
            {
                name: 'Dr. Lisa Marson',
                specialization: 'Dermatology',
                rating: 4.9,
                profilePhoto: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
                experienceYears: 12,
                about: 'Specialist in cosmetic dermatology and skin treatments.',
                fees: 1200,
                availability: {
                    days: ['MON', 'WED', 'FRI'],
                    startTime: '10:00',
                    endTime: '18:00'
                }
            },
            {
                name: 'Dr. David Chen',
                specialization: 'Neurology',
                rating: 4.7,
                profilePhoto: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
                experienceYears: 18,
                about: 'Expert in neurological disorders and brain health.',
                fees: 1800,
                availability: {
                    days: ['TUE', 'THU', 'SAT'],
                    startTime: '09:00',
                    endTime: '16:00'
                }
            },
            {
                name: 'Dr. Sarah Johnson',
                specialization: 'Pediatrics',
                rating: 4.9,
                profilePhoto: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
                experienceYears: 10,
                about: 'Dedicated pediatrician with a focus on child wellness.',
                fees: 1000,
                availability: {
                    days: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
                    startTime: '08:00',
                    endTime: '16:00'
                }
            },
            {
                name: 'Dr. Michael Brown',
                specialization: 'Orthopedics',
                rating: 4.6,
                profilePhoto: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400',
                experienceYears: 20,
                about: 'Orthopedic surgeon specializing in joint replacement.',
                fees: 2000,
                availability: {
                    days: ['MON', 'WED', 'FRI'],
                    startTime: '09:00',
                    endTime: '17:00'
                }
            },
            {
                name: 'Dr. Emily White',
                specialization: 'General Medicine',
                rating: 4.8,
                profilePhoto: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=400',
                experienceYears: 8,
                about: 'General physician for all your primary care needs.',
                fees: 800,
                availability: {
                    days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
                    startTime: '08:00',
                    endTime: '18:00'
                }
            }
        ]);

        console.log('Created doctors');

        await Medicine.create([
            { name: 'Amoxicillin 500mg', description: 'Antibiotic for bacterial infections', price: 150, stock: 100, category: 'Antibiotics' },
            { name: 'Paracetamol 650mg', description: 'Pain relief and fever reducer', price: 50, stock: 200, category: 'Pain Relief' },
            { name: 'Ibuprofen 400mg', description: 'Anti-inflammatory pain reliever', price: 80, stock: 150, category: 'Pain Relief' },
            { name: 'Cetirizine 10mg', description: 'Allergy relief medication', price: 60, stock: 180, category: 'Allergy' },
            { name: 'Omeprazole 20mg', description: 'Acid reflux and heartburn relief', price: 120, stock: 120, category: 'Gastric' },
            { name: 'Metformin 500mg', description: 'Diabetes management', price: 90, stock: 140, category: 'Diabetes' },
            { name: 'Atorvastatin 10mg', description: 'Cholesterol management', price: 200, stock: 100, category: 'Cardiac' },
            { name: 'Vitamin D3 60000 IU', description: 'Vitamin D supplement', price: 250, stock: 80, category: 'Supplements' }
        ]);

        console.log('Created medicines');

        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        await Appointment.create([
            {
                doctorId: doctors[0]._id,
                patientId: patients[0]._id,
                date: tomorrow,
                time: '10:00',
                status: 'BOOKED',
                notes: 'Regular checkup',
                idempotencyKey: `appt-${Date.now()}-1`
            },
            {
                doctorId: doctors[1]._id,
                patientId: patients[0]._id,
                date: today,
                time: '14:00',
                status: 'COMPLETED',
                notes: 'Skin consultation',
                idempotencyKey: `appt-${Date.now()}-2`
            }
        ]);

        console.log('Created appointments');

        await Prescription.create([
            {
                patientId: patients[0]._id,
                doctorId: doctors[1]._id,
                medications: [
                    { name: 'Amoxicillin', dosage: '500mg', duration: '7 days' },
                    { name: 'Paracetamol', dosage: '650mg', duration: '5 days' }
                ],
                notes: 'Take after meals'
            }
        ]);

        console.log('Created prescriptions');

        await LabTest.create([
            {
                patientId: patients[0]._id,
                doctorId: doctors[0]._id,
                testName: 'Complete Blood Count',
                results: 'Normal range',
                notes: 'All parameters within normal limits'
            }
        ]);

        console.log('Created lab tests');

        console.log('✅ Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

connectDB().then(seedData);
