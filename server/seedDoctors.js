import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Doctor from './src/models/Doctor.js';
import User from './src/models/User.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect';

const specializations = [
    'Cardiology', 'Dermatology', 'Neurology', 'Pediatrics', 'Orthopedics', 
    'General Medicine', 'Psychiatry', 'Oncology', 'ENT', 'Ophthalmology', 
    'Gastroenterology', 'Pulmonology', 'Nephrology', 'Urology', 'Dentistry'
];

const cities = [
    'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad', 
    'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'
];

const hospitals = [
    'Apollo Hospital', 'Fortis Hospital', 'Max Super Speciality', 
    'Manipal Hospital', 'Medanta The Medicity', 'AIIMS', 
    'Narayana Health', 'Columbia Asia', 'Aster CMI', 'Kokilaben Dhirubhai'
];

const firstNames = [
    'Rajesh', 'Priya', 'Amit', 'Sunita', 'Vikram', 'Meera', 'Anjali', 'Ravi', 
    'Kavita', 'Neha', 'Arjun', 'Pooja', 'Suresh', 'Kiran', 'Deepa', 'Ramesh', 
    'Lakshmi', 'Anil', 'Shreya', 'Rahul', 'Nisha', 'Venkatesh', 'Shilpa', 'Vivek',
    'Sanjay', 'Anita', 'Manish', 'Divya', 'Alok', 'Ritu', 'Sameer', 'Swati',
    'Deepak', 'Geeta', 'Mohit', 'Suman', 'Aditya', 'Tanvi', 'Varun', 'Preeti'
];

const lastNames = [
    'Kumar', 'Sharma', 'Patel', 'Rao', 'Singh', 'Iyer', 'Mehta', 'Verma', 
    'Desai', 'Kapoor', 'Nair', 'Gupta', 'Reddy', 'Nambiar', 'Krishnan', 'Menon', 
    'Joshi', 'Malhotra', 'Chopra', 'Saxena', 'Bhat', 'Jain', 'Agarwal', 'Mishra',
    'Sinha', 'Das', 'Banerjee', 'Chatterjee', 'Bose', 'Dutta', 'Roy', 'Choudhury',
    'Tiwari', 'Dubey', 'Pandey', 'Yadav', 'Khan', 'Ali', 'Ahmed', 'Hussain'
];

// HD Images from Unsplash (Medical/Doctor theme)
const doctorImages = [
    'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1612916194234-f7a701884463?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1651008325506-7c0b192ca8dd?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1622902046580-2b47f47f5471?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1618498082410-b4aa22193b38?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500&h=500&fit=crop',
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&h=500&fit=crop'
];

const generateDoctors = () => {
    const doctors = [];
    for (let i = 0; i < 40; i++) {
        const firstName = firstNames[i % firstNames.length];
        const lastName = lastNames[i % lastNames.length];
        const specialization = specializations[i % specializations.length];
        const city = cities[i % cities.length];
        const hospital = hospitals[i % hospitals.length];
        
        doctors.push({
            name: `Dr. ${firstName} ${lastName}`,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@mediconnect.com`,
            specialization: specialization,
            experienceYears: Math.floor(Math.random() * 25) + 5, 
            fees: Math.floor(Math.random() * 1500) + 500, 
            hospital: `${hospital}, ${city}`,
            city: city,
            profilePhoto: doctorImages[i % doctorImages.length],
            rating: (Math.random() * 1.5 + 3.5).toFixed(1), 
            reviews: Math.floor(Math.random() * 230) + 20 
        });
    }
    return doctors;
};

const doctorsData = generateDoctors();

const seedDoctors = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

    
        await Doctor.deleteMany({});
        await User.deleteMany({ role: 'DOCTOR' });
        console.log('🗑️  Cleared existing doctors');

        const hashedPassword = await bcrypt.hash('doctor123', 10);

        for (const doctorData of doctorsData) {
            // Create user account
            const user = await User.create({
                name: doctorData.name,
                email: doctorData.email,
                password: hashedPassword,
                role: 'DOCTOR',
                profilePhoto: doctorData.profilePhoto
            });

            // Create doctor profile
            await Doctor.create({
                userId: user._id,
                name: doctorData.name,
                specialization: doctorData.specialization,
                experienceYears: doctorData.experienceYears,
                fees: doctorData.fees,
                rating: doctorData.rating,
                profilePhoto: doctorData.profilePhoto,
                hospital: doctorData.hospital,
                city: doctorData.city,
                qualification: 'MBBS, MD',
                languages: ['English', 'Hindi'],
                about: `Dr. ${doctorData.name} is a highly skilled ${doctorData.specialization} specialist with over ${doctorData.experienceYears} years of experience.`,
                availableSlots: [
                    { day: 'Monday', startTime: '09:00', endTime: '17:00' },
                    { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
                    { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
                    { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
                    { day: 'Friday', startTime: '09:00', endTime: '17:00' },
                ],
            });

            console.log(`Created ${doctorData.name}`);
        }

        console.log(`\nSuccessfully seeded ${doctorsData.length} doctors!`);
        console.log('Login credentials for all doctors: email: [doctor email], password: doctor123');
        
        process.exit(0);
    } catch (error) {
        console.error('Error seeding doctors:', error);
        process.exit(1);
    }
};

seedDoctors();
