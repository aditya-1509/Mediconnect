import React from 'react';
import SearchBar from './SearchBar.jsx';

const HeroBanner = () => {
    return (
        <div className="relative h-[400px] w-full bg-gradient-to-r from-primary to-blue-400 overflow-hidden">
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30"></div>

            <div className="container mx-auto px-4 h-full flex flex-col justify-center items-center relative z-10 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                    Find the Best Doctors Near You
                </h1>
                <p className="text-xl text-white/90 mb-8 max-w-2xl">
                    Book appointments with top-rated specialists in your area. Simple, secure, and fast.
                </p>

                <div className="w-full max-w-3xl">
                    <SearchBar />
                </div>
            </div>
        </div>
    );
};

export default HeroBanner;
