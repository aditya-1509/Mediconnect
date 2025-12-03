import React from 'react';

const DoctorFilters = ({ specializations, selectedSpecialization, onSpecializationChange, onReset }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
            <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-slate-900 text-lg">Filters</h2>
                <button
                    onClick={onReset}
                    className="text-sm text-primary hover:underline font-medium"
                >
                    Reset
                </button>
            </div>

            {/* Specialization Filter */}
            <div className="mb-8">
                <h3 className="font-semibold text-sm text-gray-900 mb-4 uppercase tracking-wider">Specialization</h3>
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {specializations.map(spec => (
                        <label key={spec} className="flex items-center gap-3 cursor-pointer group">
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedSpecialization === spec ? 'bg-primary border-primary' : 'border-gray-300 group-hover:border-primary'}`}>
                                {selectedSpecialization === spec && <div className="w-2.5 h-2.5 bg-white rounded-sm" />}
                            </div>
                            <input
                                type="checkbox"
                                className="hidden"
                                checked={selectedSpecialization === spec}
                                onChange={() => onSpecializationChange(selectedSpecialization === spec ? '' : spec)}
                            />
                            <span className={`text-sm ${selectedSpecialization === spec ? 'text-primary font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                                {spec}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Availability Filter */}
            <div>
                <h3 className="font-semibold text-sm text-gray-900 mb-4 uppercase tracking-wider">Availability</h3>
                <div className="space-y-2">
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="w-5 h-5 rounded border border-gray-300 group-hover:border-primary flex items-center justify-center"></div>
                        <span className="text-sm text-gray-600 group-hover:text-gray-900">Available Today</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="w-5 h-5 rounded border border-gray-300 group-hover:border-primary flex items-center justify-center"></div>
                        <span className="text-sm text-gray-600 group-hover:text-gray-900">Available Tomorrow</span>
                    </label>
                </div>
            </div>
        </div>
    );
};

export default DoctorFilters;
