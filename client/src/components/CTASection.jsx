import React from 'react';

const CTASection = () => {
    return (
        <section className="py-16 bg-primary text-white">
            <div className="container mx-auto px-4 text-center">
                <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
                <p className="text-xl mb-8 opacity-90">Join thousands of patients who trust MediConnect.</p>
                <div className="space-x-4">
                    <a href="/signup" className="bg-white text-primary px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors">
                        Sign Up Now
                    </a>
                    <a href="/login" className="border border-white text-white px-8 py-3 rounded-full font-bold hover:bg-white/10 transition-colors">
                        Login
                    </a>
                </div>
            </div>
        </section>
    );
};

export default CTASection;
