import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Appointment from './src/models/Appointment.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect';

const check = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        const count = await Appointment.countDocuments();
        console.log(`Appointment count in DB: ${count}`);
        
        // Check for future appointments
        const futureCount = await Appointment.countDocuments({ date: { $gt: new Date() } });
        console.log(`Future appointments: ${futureCount}`);
        
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

check();
