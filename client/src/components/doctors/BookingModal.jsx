import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';

const BookingModal = ({ doctor, slot, onClose }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleConfirm = async () => {
        try {
            setLoading(true);
            setError(null);

            await api.post('/appointments', {
                doctorId: doctor._id,
                date: slot.date,
                time: slot.time,
                mode: 'In-Hospital',
                idempotencyKey: `${doctor._id}-${slot.date}-${slot.time}-${Date.now()}`
            });

            navigate('/patient/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book appointment');
        } finally {
            setLoading(false);
        }
    };

    if (!slot) return null;

    const formattedDate = new Date(slot.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="bg-primary p-6 text-white flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-bold">Confirm Booking</h2>
                        <p className="text-white/80 text-sm mt-1">Please review your appointment details</p>
                    </div>
                    <button onClick={onClose} className="text-white/70 hover:text-white transition">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Doctor Info */}
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden">
                            <img src={doctor.profilePhoto} alt={doctor.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">{doctor.name}</h3>
                            <p className="text-primary text-sm font-medium">{doctor.specialization}</p>
                            <p className="text-gray-500 text-xs">{doctor.hospital}</p>
                        </div>
                    </div>

                    {/* Slot Details */}
                    <div className="bg-sage-light/50 rounded-xl p-4 space-y-3 border border-sage-light">
                        <div className="flex items-center gap-3 text-gray-700">
                            <Calendar className="w-5 h-5 text-primary" />
                            <span className="font-medium">{formattedDate}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <Clock className="w-5 h-5 text-primary" />
                            <span className="font-medium">{slot.time}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <MapPin className="w-5 h-5 text-primary" />
                            <span className="font-medium">In-Hospital Consultation</span>
                        </div>
                    </div>

                    {/* Fees */}
                    <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                        <span className="text-gray-600">Consultation Fee</span>
                        <span className="text-xl font-bold text-gray-900">₹{doctor.fees}</span>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={loading}
                            className="flex-1 px-4 py-3 bg-primary text-white font-bold rounded-xl hover:bg-green-dark transition shadow-lg shadow-primary/30 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    Confirm Booking
                                    <CheckCircle className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingModal;
