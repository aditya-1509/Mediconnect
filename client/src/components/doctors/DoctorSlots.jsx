import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Clock, Calendar } from 'lucide-react';
import api from '../../api/axios';

const DoctorSlots = ({ doctorId, onSlotSelect }) => {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDateIndex, setSelectedDateIndex] = useState(0);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [dateRange, setDateRange] = useState({ start: new Date(), end: new Date() });

    useEffect(() => {
        const start = new Date();
        const end = new Date();
        end.setDate(end.getDate() + 14);
        setDateRange({ start, end });
        fetchSlots(start, end);
    }, [doctorId]);

    const fetchSlots = async (start, end) => {
        try {
            setLoading(true);
            const response = await api.get(`/doctors/${doctorId}/slots`, {
                params: {
                    start: start.toISOString(),
                    end: end.toISOString()
                }
            });
            setSlots(response.data);
        } catch (error) {
            console.error('Error fetching slots:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDateSelect = (index) => {
        setSelectedDateIndex(index);
        setSelectedSlot(null);
    };

    const handleSlotClick = (time, section) => {
        setSelectedSlot(time);
        if (onSlotSelect) {
            onSlotSelect({
                date: slots[selectedDateIndex].date,
                time,
                section
            });
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return {
            day: date.toLocaleDateString('en-US', { weekday: 'short' }),
            date: date.getDate(),
            full: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        };
    };

    if (loading && slots.length === 0) {
        return <div className="animate-pulse h-64 bg-gray-100 rounded-xl"></div>;
    }

    if (slots.length === 0) {
        return <div className="text-center py-8 text-gray-500">No slots available</div>;
    }

    const currentSlotData = slots[selectedDateIndex];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Available Slots
                </h3>
            </div>

            {/* Date Strip */}
            <div className="flex items-center border-b border-gray-100">
                <button
                    onClick={() => setSelectedDateIndex(Math.max(0, selectedDateIndex - 1))}
                    disabled={selectedDateIndex === 0}
                    className="p-2 hover:bg-gray-100 disabled:opacity-30 transition"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex-1 overflow-x-auto flex gap-2 p-2 no-scrollbar scroll-smooth">
                    {slots.map((slot, index) => {
                        const { day, date } = formatDate(slot.date);
                        const totalSlots =
                            slot.morning.filter(s => s.available).length +
                            slot.afternoon.filter(s => s.available).length +
                            slot.evening.filter(s => s.available).length;

                        return (
                            <button
                                key={slot._id}
                                onClick={() => handleDateSelect(index)}
                                className={`flex-shrink-0 w-16 py-3 rounded-lg flex flex-col items-center justify-center transition border ${selectedDateIndex === index
                                        ? 'bg-primary text-white border-primary shadow-md'
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-primary/50'
                                    }`}
                            >
                                <span className="text-xs font-medium uppercase">{day}</span>
                                <span className="text-lg font-bold">{date}</span>
                                <span className={`text-[10px] mt-1 ${selectedDateIndex === index ? 'text-white/80' : 'text-green-600'}`}>
                                    {totalSlots} slots
                                </span>
                            </button>
                        );
                    })}
                </div>

                <button
                    onClick={() => setSelectedDateIndex(Math.min(slots.length - 1, selectedDateIndex + 1))}
                    disabled={selectedDateIndex === slots.length - 1}
                    className="p-2 hover:bg-gray-100 disabled:opacity-30 transition"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {/* Slots Grid */}
            <div className="p-6 max-h-[400px] overflow-y-auto custom-scrollbar">
                {['morning', 'afternoon', 'evening'].map((section) => {
                    const sectionSlots = currentSlotData?.[section] || [];
                    if (sectionSlots.length === 0) return null;

                    return (
                        <div key={section} className="mb-6 last:mb-0">
                            <h4 className="text-sm font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                {section}
                            </h4>
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                                {sectionSlots.map((slot, idx) => (
                                    <button
                                        key={`${section}-${idx}`}
                                        disabled={!slot.available}
                                        onClick={() => handleSlotClick(slot.time, section)}
                                        className={`py-2 px-1 rounded-md text-sm font-medium transition border ${!slot.available
                                                ? 'bg-gray-100 text-gray-400 border-transparent cursor-not-allowed decoration-slice'
                                                : selectedSlot === slot.time
                                                    ? 'bg-primary text-white border-primary shadow-sm'
                                                    : 'bg-white text-primary border-primary hover:bg-primary/5'
                                            }`}
                                    >
                                        {slot.time}
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DoctorSlots;
