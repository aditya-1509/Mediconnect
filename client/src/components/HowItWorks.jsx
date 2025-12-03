import React from 'react';
import { Search, Calendar, Stethoscope } from 'lucide-react';

const steps = [
    { title: 'Search', description: 'Find a doctor by name or specialization.', Icon: Search },
    { title: 'Book', description: 'Choose a convenient time slot.', Icon: Calendar },
    { title: 'Consult', description: 'Visit the doctor or consult online.', Icon: Stethoscope },
];

const HowItWorks = () => {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4 text-center">
                <h2 className="text-3xl font-bold mb-12 text-text">How It Works</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {steps.map((step, index) => (
                        <div key={index} className="flex flex-col items-center">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                <step.Icon className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                            <p className="text-gray-600 max-w-xs">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
