import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Doctor from './src/models/Doctor.js';
import DoctorSlot from './src/models/DoctorSlot.js';
import { generateSlotsForDoctor } from './src/utils/slotGenerator.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect';

const seedSlots = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing slots
        await DoctorSlot.deleteMany({});
        console.log('Cleared existing slots');

        const doctors = await Doctor.find({});
        console.log(`Found ${doctors.length} doctors. Generating slots...`);

        const today = new Date();
        
        for (const doctor of doctors) {
            await generateSlotsForDoctor(doctor._id, today, 90);
            process.stdout.write('.'); // Progress indicator
        }

        console.log(`\nSuccessfully generated 90 days of slots for ${doctors.length} doctors.`);
        process.exit(0);
    } catch (error) {
        console.error(' Error seeding slots:', error);
        process.exit(1);
    }
};

seedSlots();
