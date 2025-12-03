import mongoose from 'mongoose';
import Doctor from './src/models/Doctor.js';

const MONGODB_URI = 'mongodb://localhost:27017/mediconnect';

const check = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        const count = await Doctor.countDocuments();
        console.log(`Doctor count in DB: ${count}`);
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

check();
