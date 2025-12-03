import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars from server root
dotenv.config({ path: join(__dirname, '../.env') });

import Doctor from '../src/models/Doctor.js';
import { generateSlotsForDoctor } from '../src/utils/slotGenerator.js';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message);
        process.exit(1);
    }
};

const regenerateSlots = async () => {
    try {
        await connectDB();

        console.log('Fetching doctors...');
        const doctors = await Doctor.find({});
        console.log(`Found ${doctors.length} doctors.`);

        const today = new Date();
        // Reset time to midnight UTC to ensure consistent slot generation
        today.setUTCHours(0, 0, 0, 0);

        console.log('Regenerating slots for the next 90 days...');
        
        for (const doctor of doctors) {
            process.stdout.write(`Processing Dr. ${doctor.name}... `);
            await generateSlotsForDoctor(doctor._id, today, 90);
            console.log('Done.');
        }

        console.log('\n✅ Slots regenerated successfully!');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error regenerating slots:', error);
        process.exit(1);
    }
};

regenerateSlots();
