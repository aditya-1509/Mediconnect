import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import DoctorSlots from '../components/doctors/DoctorSlots';
import BookingModal from '../components/doctors/BookingModal';
import Navbar from '../components/Navbar';

const DoctorProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedSlot, setSelectedSlot] = useState(null);

    useEffect(() => {
        fetchDoctor();
    }, [id]);

    const fetchDoctor = async () => {
        try {
            const { data } = await api.get(`/doctors/${id}`);
            setDoctor(data);
        } catch (error) {
            console.error('Failed to fetch doctor', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSlotSelect = (slot) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        setSelectedSlot(slot);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!doctor) {
        return <div className="text-center py-20">Doctor not found</div>;
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar showBackButton={true} />

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Doctor Info */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                            <div className="w-full h-64 bg-gray-200 rounded-lg mb-4 overflow-hidden">
                                {doctor.profilePhoto ? (
                                    <img src={doctor.profilePhoto} alt={doctor.name} className="w-full h-full object-cover transition hover:scale-105 duration-500" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                                )}
                            </div>
                            <h1 className="text-2xl font-bold mb-1 text-gray-900">{doctor.name}</h1>
                            <p className="text-primary font-medium mb-4">{doctor.specialization}</p>

                            <div className="space-y-4 text-sm text-gray-600 border-t border-gray-100 pt-4">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold">Experience</span>
                                    <span>{doctor.experienceYears} years</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold">Rating</span>
                                    <span className="text-accent font-bold flex items-center gap-1">
                                        ★ {doctor.rating}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold">Consultation Fee</span>
                                    <span className="text-gray-900 font-bold text-lg">₹{doctor.fees}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold">Hospital</span>
                                    <span className="text-right max-w-[60%]">{doctor.hospital || 'MediConnect Hospital'}</span>
                                </div>
                            </div>

                            {doctor.about && (
                                <div className="mt-6 pt-4 border-t border-gray-100">
                                    <h3 className="font-semibold mb-2 text-gray-900">About Doctor</h3>
                                    <p className="text-sm text-gray-600 leading-relaxed">{doctor.about}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Availability Calendar */}
                    <div className="lg:col-span-2">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Book Appointment</h2>
                            <p className="text-gray-600">Select a time slot to book an in-hospital consultation.</p>
                        </div>

                        <DoctorSlots
                            doctorId={id}
                            onSlotSelect={handleSlotSelect}
                        />
                    </div>
                </div>
            </div>

            {/* Booking Modal */}
            {selectedSlot && (
                <BookingModal
                    doctor={doctor}
                    slot={selectedSlot}
                    onClose={() => setSelectedSlot(null)}
                />
            )}
        </div>
    );
};

export default DoctorProfile;
