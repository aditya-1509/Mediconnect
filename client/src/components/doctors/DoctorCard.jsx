import React from 'react';
import { MapPin, Clock, Star, ShieldCheck, Hospital } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DoctorCard = ({ doctor }) => {
    const navigate = useNavigate();

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all border border-gray-100 flex flex-col md:flex-row gap-6">
            {/* Doctor Image */}
            <div className="w-full md:w-48 h-48 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden relative group">
                {doctor.profilePhoto ? (
                    <img
                        src={doctor.profilePhoto}
                        alt={doctor.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-sage-light">
                        <Hospital className="w-12 h-12 opacity-50" />
                    </div>
                )}
                <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-xs font-bold text-primary shadow-sm flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                </div>
            </div>

            {/* Doctor Details */}
            <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">{doctor.name}</h3>
                        <p className="text-primary font-medium mb-2">{doctor.specialization}</p>
                        <p className="text-sm text-gray-500 mb-4">{doctor.experienceYears} years experience overall</p>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded text-green-700 font-bold text-sm mb-1">
                            <Star className="w-3 h-3 fill-current" />
                            {doctor.rating}
                        </div>
                        <p className="text-xs text-gray-400">{doctor.reviews || '50+'} Reviews</p>
                    </div>
                </div>

                <div className="flex items-start gap-2 text-sm text-gray-600 mb-4">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                        <span className="font-semibold text-slate-700">{doctor.hospital}</span>
                        <br />
                        <span className="text-gray-500">{doctor.city}</span>
                    </span>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600 pb-4 border-b border-gray-100 mb-4">
                    <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-primary" />
                        <span className="text-green-600 font-medium">Available Today</span>
                    </div>
                    <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                    <div>₹{doctor.fees} Consultation fee</div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => navigate(`/doctors/${doctor._id}`)}
                        className="flex-1 bg-accent text-white py-2.5 rounded-lg font-bold hover:bg-orange-600 transition shadow-sm"
                    >
                        Book Appointment
                    </button>
                    <button
                        onClick={() => navigate(`/doctors/${doctor._id}`)}
                        className="px-6 py-2.5 rounded-lg font-semibold border border-primary text-primary hover:bg-sage-light transition"
                    >
                        View Profile
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DoctorCard;
