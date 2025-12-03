import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Doctor from './src/models/Doctor.js';
import User from './src/models/User.js';
import Appointment from './src/models/Appointment.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect';

const patientNames = [
    'Aarav Patel', 'Vivaan Singh', 'Aditya Sharma', 'Vihaan Gupta', 'Arjun Kumar',
    'Sai Iyer', 'Reyansh Verma', 'Krishna Mehta', 'Ishaan Reddy', 'Shaurya Nair'
];

const generateAppointments = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // 1. Create Dummy Patients
        const patients = [];
        for (let i = 0; i < patientNames.length; i++) {
            const name = patientNames[i];
            const email = `patient${i}@example.com`;
            
            let user = await User.findOne({ email });
            if (!user) {
                user = await User.create({
                    name,
                    email,
                    password: 'password123', 
                    role: 'PATIENT',
                    phone: `9${Date.now().toString().slice(-8)}${i}` 
                });
                console.log(`Created patient: ${name}`);
            }
            patients.push(user);
        }

   
        const doctors = await Doctor.find({});
        console.log(`Found ${doctors.length} doctors.`);

    
        await Appointment.deleteMany({});
        console.log('Cleared existing appointments.');

        const appointments = [];
        const today = new Date();
        const threeMonthsLater = new Date();
        threeMonthsLater.setMonth(today.getMonth() + 3);

        for (const doctor of doctors) {
            
            const numAppointments = Math.floor(Math.random() * 3) + 3;

            for (let j = 0; j < numAppointments; j++) {
                const patient = patients[Math.floor(Math.random() * patients.length)];
                
            
                const appointmentDate = new Date(today.getTime() + Math.random() * (threeMonthsLater.getTime() - today.getTime()));
                
                // Random time between 9 AM and 5 PM
                const hour = Math.floor(Math.random() * 9) + 9;
                const minute = Math.random() < 0.5 ? '00' : '30';
                const time = `${hour.toString().padStart(2, '0')}:${minute}`;

                appointments.push({
                    doctorId: doctor._id,
                    patientId: patient._id,
                    date: appointmentDate,
                    time: time,
                    status: 'BOOKED',
                    notes: 'Regular checkup'
                });
            }
        }

        await Appointment.insertMany(appointments);
        console.log(`Successfully seeded ${appointments.length} appointments for ${doctors.length} doctors.`);

        process.exit(0);
    } catch (error) {
        console.error('Error seeding appointments:', error);
        process.exit(1);
    }
};

generateAppointments();
