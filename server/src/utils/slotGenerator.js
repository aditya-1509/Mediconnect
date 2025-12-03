import DoctorSlot from '../models/DoctorSlot.js';

const generateTimeSlots = (startHour, endHour, intervalMinutes = 15) => {
    const slots = [];
    let current = new Date();
    current.setUTCHours(startHour, 0, 0, 0);
    
    const end = new Date();
    end.setUTCHours(endHour, 0, 0, 0);

    while (current < end) {
        const timeString = current.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
        slots.push({ time: timeString, available: true });
        current.setUTCMinutes(current.getUTCMinutes() + intervalMinutes);
    }
    return slots;
};

const generateDailySlots = (date) => {
    const morning = generateTimeSlots(8, 12);
    const afternoon = generateTimeSlots(12, 16);
    const evening = generateTimeSlots(16, 20);

    const blockRandomly = (slots) => {
        return slots.map(slot => ({
            ...slot,
            available: Math.random() > 0.2
        }));
    };

    return {
        morning: blockRandomly(morning),
        afternoon: blockRandomly(afternoon),
        evening: blockRandomly(evening)
    };
};

export const generateSlotsForDoctor = async (doctorId, startDate, days = 90) => {
    const slotsToInsert = [];
    
    for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setUTCDate(date.getUTCDate() + i);
        date.setUTCHours(0, 0, 0, 0);

        const { morning, afternoon, evening } = generateDailySlots(date);

        const totalAvailable = [...morning, ...afternoon, ...evening].filter(s => s.available).length;
        if (totalAvailable < 3) {
            if (morning.length > 0) morning[0].available = true;
            if (afternoon.length > 0) afternoon[0].available = true;
            if (evening.length > 0) evening[0].available = true;
        }

        slotsToInsert.push({
            updateOne: {
                filter: { doctorId, date },
                update: { 
                    $setOnInsert: { 
                        doctorId, 
                        date, 
                        morning, 
                        afternoon, 
                        evening 
                    } 
                },
                upsert: true
            }
        });
    }

    if (slotsToInsert.length > 0) {
        await DoctorSlot.bulkWrite(slotsToInsert);
    }
};
