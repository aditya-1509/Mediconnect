import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import { z } from 'zod';

export const getAvailableSlots = async (req, res) => {
    try {
        const { doctorId, dateFrom, dateTo } = req.query;
        
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        const appointments = await Appointment.find({
            doctorId,
            date: { $gte: new Date(dateFrom), $lte: new Date(dateTo) },
            status: { $in: ['BOOKED', 'CONFIRMED'] }
        });

        const slots = [];
        const start = new Date(dateFrom);
        const end = new Date(dateTo);

        for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase().substring(0, 3);
            
            if (doctor.availability?.days?.includes(dayName)) {
                const dateStr = d.toISOString().split('T')[0];
                const availableTimes = generateTimeSlots(
                    doctor.availability.startTime,
                    doctor.availability.endTime
                );

                const bookedTimes = appointments
                    .filter(apt => apt.date.toISOString().split('T')[0] === dateStr)
                    .map(apt => apt.time);
                
                const freeTimes = availableTimes.filter(time => !bookedTimes.includes(time));
                
                if (freeTimes.length > 0) {
                    slots.push({ date: dateStr, times: freeTimes });
                }
            }
        }

        res.json({ doctorId, available: slots });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

function generateTimeSlots(start, end) {
    const slots = [];
    let current = start;
    
    while (current < end) {
        slots.push(current);
        const [hours, minutes] = current.split(':');
        const nextMinutes = parseInt(minutes) + 30;
        const nextHours = parseInt(hours) + Math.floor(nextMinutes / 60);
        current = `${String(nextHours).padStart(2, '0')}:${String(nextMinutes % 60).padStart(2, '0')}`;
    }
    
    return slots;
}

export const getAppointments = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const userId = req.user.userId;
        const role = req.user.role;

        const query = {};
        if (role === 'PATIENT') {
            query.patientId = userId;
        } else if (role === 'DOCTOR') {
            query.doctorId = userId;
        }

        if (status) {
            query.status = status;
        }

        const appointments = await Appointment.find(query)
            .populate('doctorId', 'name specialization profilePhoto')
            .populate('patientId', 'name email phone')
            .sort({ date: -1, time: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Appointment.countDocuments(query);

        res.json({
            data: appointments,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

import DoctorSlot from '../models/DoctorSlot.js';

export const createAppointment = async (req, res) => {
    try {
        const schema = z.object({
            doctorId: z.string(),
            date: z.string(),
            time: z.string(),
            mode: z.string().default('In-Hospital'),
            notes: z.string().optional(),
            idempotencyKey: z.string()
        });

        const validated = schema.parse(req.body);
        const appointmentDate = new Date(validated.date);
        appointmentDate.setUTCHours(0, 0, 0, 0);

        const existing = await Appointment.findOne({ idempotencyKey: validated.idempotencyKey });
        if (existing) {
            return res.status(200).json(existing);
        }

        const slotDoc = await DoctorSlot.findOne({
            doctorId: validated.doctorId,
            date: appointmentDate
        });
        // console.log(slotDoc)
        if (!slotDoc) {
            return res.status(404).json({ message: 'No slots found for this date' });
        }

        let slotFound = false;
        let slotSection = '';
        let slotIndex = -1;

        ['morning', 'afternoon', 'evening'].forEach(section => {
            const idx = slotDoc[section].findIndex(s => s.time === validated.time);
            if (idx !== -1) {
                if (slotDoc[section][idx].available) {
                    slotFound = true;
                    slotSection = section;
                    slotIndex = idx;
                }
            }
        });

        if (!slotFound) {
            return res.status(409).json({ message: 'Slot not available' });
        }

        const appointment = await Appointment.create({
            ...validated,
            patientId: req.user.userId,
            date: appointmentDate,
            status: 'CONFIRMED'
        });

        slotDoc[slotSection][slotIndex].available = false;
        await slotDoc.save();

        res.status(201).json(appointment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes, date, time } = req.body;

        const appointment = await Appointment.findById(id);
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        const userId = req.user.userId;
        const role = req.user.role;
        
        if (role === 'PATIENT' && appointment.patientId.toString() !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        if (role === 'DOCTOR' && appointment.doctorId.toString() !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (status) appointment.status = status;
        if (notes) appointment.notes = notes;
        
        if (date && time) {
            const conflict = await Appointment.findOne({
                _id: { $ne: id },
                doctorId: appointment.doctorId,
                date: new Date(date),
                time: time,
                status: { $in: ['BOOKED', 'CONFIRMED'] }
            });
            
            if (conflict) {
                return res.status(409).json({ message: 'New slot already taken' });
            }
            
            appointment.date = new Date(date);
            appointment.time = time;
        }

        await appointment.save();
        res.json(appointment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
