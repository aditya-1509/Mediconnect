import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Medicine from './src/models/Medicine.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect';

const medicines = [
    // Pain Relief
    {
        name: 'Paracetamol 500mg (Strip of 10)',
        sku: 'MED-PARA-500-10',
        category: 'Pain Relief',
        price: 60,
        description: 'Effective relief from fever, headache, and body pain. Safe for adults and children above 6 years.',
        stock: 150,
        rating: 4.8,
        inStock: true,
        image: '/images/medicines/paracetamol.png'
    },
    {
        name: 'Ibuprofen 400mg (Strip of 10)',
        sku: 'MED-IBU-400-10',
        category: 'Pain Relief',
        price: 80,
        description: 'Anti-inflammatory pain reliever for headaches, toothaches, and muscle pain.',
        stock: 120,
        rating: 4.6,
        inStock: true,
        image: '/images/medicines/ibuprofen.png'
    },
    {
        name: 'Aspirin 75mg (Strip of 14)',
        sku: 'MED-ASP-75-14',
        category: 'Pain Relief',
        price: 45,
        description: 'Low-dose aspirin for heart health and pain relief.',
        stock: 100,
        rating: 4.5,
        inStock: true,
        image: '/images/medicines/aspirin.png'
    },
    
    // Cold & Flu
    {
        name: 'Cough Syrup 100ml',
        sku: 'MED-COUGH-100',
        category: 'Cold & Flu',
        price: 120,
        description: 'Effective relief from dry and wet cough. Soothes throat irritation.',
        stock: 80,
        rating: 4.7,
        inStock: true,
        image: '/images/medicines/cough-syrup.png'
    },
    {
        name: 'Cold & Flu Relief (Strip of 10)',
        sku: 'MED-COLD-10',
        category: 'Cold & Flu',
        price: 95,
        description: 'Multi-symptom cold and flu relief including fever, headache, and congestion.',
        stock: 90,
        rating: 4.6,
        inStock: true,
        image: '/images/medicines/cold-relief.png'
    },
    {
        name: 'Nasal Decongestant Spray',
        sku: 'MED-NASAL-SPRAY',
        category: 'Cold & Flu',
        price: 150,
        description: 'Fast relief from nasal congestion and stuffiness.',
        stock: 60,
        rating: 4.4,
        inStock: true,
        image: '/images/medicines/nasal-spray.png'
    },
    
    // Vitamins & Supplements
    {
        name: 'Vitamin C 500mg (Bottle of 30)',
        sku: 'SUP-VITC-500-30',
        category: 'Supplements',
        price: 250,
        description: 'Boosts immunity and supports overall health. One tablet daily.',
        stock: 100,
        rating: 4.8,
        inStock: true,
        image: '/images/medicines/vitamin-c.png'
    },
    {
        name: 'Vitamin D3 1000 IU (Bottle of 60)',
        sku: 'SUP-VITD-1000-60',
        category: 'Supplements',
        price: 320,
        description: 'Essential for bone health and calcium absorption.',
        stock: 85,
        rating: 4.7,
        inStock: true,
        image: '/images/medicines/vitamin-d3.png'
    },
    {
        name: 'Multivitamin (Bottle of 30)',
        sku: 'SUP-MULTI-30',
        category: 'Supplements',
        price: 450,
        description: 'Complete daily nutrition with essential vitamins and minerals.',
        stock: 120,
        rating: 4.9,
        inStock: true,
        image: '/images/medicines/multivitamin.png'
    },
    {
        name: 'Omega-3 Fish Oil (Bottle of 60)',
        sku: 'SUP-OMEGA3-60',
        category: 'Supplements',
        price: 580,
        description: 'Supports heart, brain, and joint health.',
        stock: 70,
        rating: 4.8,
        inStock: true,
        image: '/images/medicines/omega3.png'
    },
    
    // Digestive Health
    {
        name: 'Digestive Enzymes (Bottle of 60)',
        sku: 'MED-DIGEST-60',
        category: 'Digestive Health',
        price: 320,
        description: 'Helps improve digestion and nutrient absorption.',
        stock: 65,
        rating: 4.5,
        inStock: true,
        image: '/images/medicines/digestive-enzymes.png'
    },
    {
        name: 'Antacid Tablets (Strip of 20)',
        sku: 'MED-ANTACID-20',
        category: 'Digestive Health',
        price: 75,
        description: 'Fast relief from heartburn, acidity, and indigestion.',
        stock: 140,
        rating: 4.6,
        inStock: true,
        image: '/images/medicines/antacid.png'
    },
    {
        name: 'Probiotic Capsules (Bottle of 30)',
        sku: 'SUP-PROB-30',
        category: 'Digestive Health',
        price: 480,
        description: 'Supports gut health and digestive balance.',
        stock: 55,
        rating: 4.7,
        inStock: true,
        image: '/images/medicines/probiotic.png'
    },
    
    // First Aid
    {
        name: 'First Aid Kit',
        sku: 'FA-KIT-BASIC',
        category: 'First Aid',
        price: 450,
        description: 'Complete first aid kit with bandages, antiseptic, and essential supplies.',
        stock: 40,
        rating: 4.8,
        inStock: true,
        image: '/images/medicines/first-aid-kit.png'
    },
    {
        name: 'Adhesive Bandages (Pack of 50)',
        sku: 'FA-BANDAGE-50',
        category: 'First Aid',
        price: 120,
        description: 'Assorted sizes of sterile adhesive bandages.',
        stock: 200,
        rating: 4.5,
        inStock: true,
        image: '/images/medicines/bandages.png'
    },
    {
        name: 'Antiseptic Cream 25g',
        sku: 'FA-ANTISEP-25',
        category: 'First Aid',
        price: 95,
        description: 'Prevents infection in minor cuts, burns, and wounds.',
        stock: 110,
        rating: 4.6,
        inStock: true,
        image: '/images/medicines/antiseptic.png'
    },
    
    // Personal Care
    {
        name: 'Hand Sanitizer 100ml',
        sku: 'PC-SANITIZER-100',
        category: 'Personal Care',
        price: 50,
        description: '99.9% germ protection. Alcohol-based hand sanitizer.',
        stock: 250,
        rating: 4.7,
        inStock: true,
        image: '/images/medicines/hand-sanitizer.png'
    },
    {
        name: 'Face Masks (Pack of 50)',
        sku: 'PC-MASK-50',
        category: 'Personal Care',
        price: 280,
        description: '3-layer disposable protective face masks.',
        stock: 180,
        rating: 4.6,
        inStock: true,
        image: '/images/medicines/face-masks.png'
    },
    {
        name: 'Digital Thermometer',
        sku: 'PC-THERMO-DIG',
        category: 'Personal Care',
        price: 350,
        description: 'Fast and accurate temperature measurement.',
        stock: 75,
        rating: 4.8,
        inStock: true,
        image: '/images/medicines/thermometer.png'
    },
    {
        name: 'Blood Pressure Monitor',
        sku: 'PC-BP-MONITOR',
        category: 'Personal Care',
        price: 1200,
        description: 'Automatic digital blood pressure monitor for home use.',
        stock: 35,
        rating: 4.7,
        inStock: true,
        image: '/images/medicines/bp-monitor.png'
    },
    
    // Antibiotics (existing)
    {
        name: 'Amoxicillin 500mg (Strip of 10)',
        sku: 'MED-AMOX-500-10',
        category: 'Antibiotics',
        price: 180,
        description: 'Antibiotic for bacterial infections. Prescription required.',
        stock: 60,
        rating: 4.5,
        inStock: true,
        image: '/images/medicines/amoxicillin.png'
    }
];

const seedMedicines = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log(' Connected to MongoDB');

        await Medicine.deleteMany({});
        console.log(' Cleared existing medicines');

        await Medicine.insertMany(medicines);
        console.log(`Successfully seeded ${medicines.length} medicines`);
        
        process.exit(0);
    } catch (error) {
        console.error('Error seeding medicines:', error);
        process.exit(1);
    }
};

seedMedicines();
