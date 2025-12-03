import cron from 'node-cron';
import Doctor from '../models/Doctor.js';
import DoctorSlot from '../models/DoctorSlot.js';
import { generateSlotsForDoctor } from '../utils/slotGenerator.js';

cron.schedule('0 0 * * *', async () => {
    console.log('🔄 Running daily slot maintenance...');
    try {
        const doctors = await Doctor.find({});
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        await DoctorSlot.deleteMany({ date: { $lt: today } });
        console.log('🗑️  Deleted past slots');

        for (const doctor of doctors) {
            await generateSlotsForDoctor(doctor._id, today, 90);
        }
        console.log('✅ Daily slot maintenance complete');
    } catch (error) {
        console.error('❌ Error in daily slot maintenance:', error);
    }
});
