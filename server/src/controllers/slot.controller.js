import DoctorSlot from '../models/DoctorSlot.js';
import Doctor from '../models/Doctor.js';
import { generateSlotsForDoctor } from '../utils/slotGenerator.js';

export const getDoctorSlots = async (req, res) => {
    try {
        const { id } = req.params;
        const { start, end } = req.query;

        if (!start || !end) {
            return res.status(400).json({ message: 'Start and end dates are required' });
        }

        const startDate = new Date(start);
        const endDate = new Date(end);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);

        const slots = await DoctorSlot.find({
            doctorId: id,
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: 1 });

        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const regenerateSlots = async (req, res) => {
    try {
        const doctors = await Doctor.find({});
        const today = new Date();
        
        console.log(`Regenerating slots for ${doctors.length} doctors...`);
        
        for (const doctor of doctors) {
            await generateSlotsForDoctor(doctor._id, today, 90);
        }

        res.json({ message: 'Slots regenerated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
