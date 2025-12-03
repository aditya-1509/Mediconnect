import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import Sidebar from '../components/Sidebar.jsx';
import { Calendar, Clock, MapPin, User, AlertCircle, CheckCircle, XCircle, Search, Filter, Phone, Mail } from 'lucide-react';

const MyAppointments = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [showRescheduleModal, setShowRescheduleModal] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [rescheduleDate, setRescheduleDate] = useState('');
    const [rescheduleTime, setRescheduleTime] = useState('');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const { data } = await api.get('/appointments');
            setAppointments(data.data);
        } catch (error) {
            console.error('Failed to fetch appointments', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelAppointment = async (appointmentId) => {
        if (!confirm('Are you sure you want to cancel this appointment?')) return;

        try {
            await api.patch(`/appointments/${appointmentId}`, { status: 'CANCELLED' });
            alert('Appointment cancelled successfully!');
            await fetchAppointments();
        } catch (error) {
            console.error('Failed to cancel appointment', error);
            alert(error.response?.data?.message || 'Failed to cancel appointment. Please try again.');
        }
    };

    const handleReschedule = (appointment) => {
        setSelectedAppointment(appointment);
        setRescheduleDate(new Date(appointment.date).toISOString().split('T')[0]);
        setRescheduleTime(appointment.time);
        setShowRescheduleModal(true);
    };

    const handleRescheduleSubmit = async () => {
        if (!rescheduleDate || !rescheduleTime) {
            alert('Please select both date and time');
            return;
        }

        try {
            await api.patch(`/appointments/${selectedAppointment._id}`, {
                date: rescheduleDate,
                time: rescheduleTime
            });
            setShowRescheduleModal(false);
            setSelectedAppointment(null);
            alert('Appointment rescheduled successfully!');
            await fetchAppointments();
        } catch (error) {
            console.error('Failed to reschedule appointment', error);
            alert(error.response?.data?.message || 'Failed to reschedule appointment. Please try again.');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'BOOKED':
            case 'CONFIRMED':
                return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'COMPLETED':
                return 'bg-lime/20 text-primary-dark border-lime';
            case 'CANCELLED':
                return 'bg-red-50 text-red-700 border-red-200';
            default:
                return 'bg-gray-50 text-slate border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'BOOKED':
            case 'CONFIRMED':
                return <Clock className="w-4 h-4" />;
            case 'COMPLETED':
                return <CheckCircle className="w-4 h-4" />;
            case 'CANCELLED':
                return <XCircle className="w-4 h-4" />;
            default:
                return <AlertCircle className="w-4 h-4" />;
        }
    };

    const filteredAppointments = appointments.filter(apt => {
        const matchesStatus = filterStatus === 'All' || apt.status === filterStatus;
        const matchesSearch = !searchQuery ||
            apt.doctorId?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            apt.doctorId?.specialization.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    if (loading) {
        return (
            <div className="flex h-screen bg-cloud">
                <Sidebar activeItem="My Appointments" />
                <div className="flex-1 flex justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-cloud">
            <Sidebar activeItem="My Appointments" />

            <div className="flex-1 overflow-y-auto">
                <div className="max-w-7xl mx-auto px-xl py-xl">
                    <div className="mb-xl">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h1 className="text-display text-text font-display font-semibold mb-2">My Appointments</h1>
                                <p className="text-body text-slate">View and manage all your medical appointments</p>
                            </div>
                            <button
                                onClick={() => navigate('/doctors')}
                                className="px-6 py-3 bg-gradient-hero text-white rounded-pill font-medium hover:shadow-primary transition-all flex items-center gap-2"
                            >
                                <Calendar className="w-5 h-5" />
                                Book New Appointment
                            </button>
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <div className="flex-1 relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by doctor name or specialization..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-pill text-body focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                />
                            </div>
                            <div className="flex gap-2 overflow-x-auto">
                                {['All', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map(status => (
                                    <button
                                        key={status}
                                        onClick={() => setFilterStatus(status)}
                                        className={`px-6 py-3 rounded-pill font-medium whitespace-nowrap transition-all ${filterStatus === status
                                            ? 'bg-gradient-hero text-white shadow-primary'
                                            : 'bg-white text-slate hover:bg-sand border border-gray-200'
                                            }`}
                                    >
                                        {status === 'All' ? 'All Appointments' : status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {filteredAppointments.length === 0 ? (
                        <div className="bg-white rounded-large p-16 text-center shadow-apollo">
                            <div className="w-24 h-24 rounded-full bg-gradient-soft mx-auto mb-6 flex items-center justify-center">
                                <Calendar className="w-12 h-12 text-primary" />
                            </div>
                            <h3 className="text-heading text-text font-semibold mb-2">No Appointments Found</h3>
                            <p className="text-body text-slate mb-6">
                                {searchQuery || filterStatus !== 'All'
                                    ? 'Try adjusting your search or filters'
                                    : 'You haven\'t booked any appointments yet'}
                            </p>
                            <button
                                onClick={() => navigate('/doctors')}
                                className="px-6 py-3 bg-gradient-hero text-white rounded-pill font-medium hover:shadow-primary transition-all"
                            >
                                Find a Doctor
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredAppointments.map((apt) => (
                                <div
                                    key={apt._id}
                                    className="bg-white rounded-large shadow-apollo border border-gray-100 hover:shadow-elevated hover:border-primary/30 transition-all duration-300 overflow-hidden"
                                >
                                    <div className="p-6">
                                        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="relative flex-shrink-0">
                                                    <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-soft">
                                                        {apt.doctorId?.profilePhoto ? (
                                                            <img
                                                                src={apt.doctorId.profilePhoto}
                                                                alt={apt.doctorId.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <User className="w-8 h-8 text-primary" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center ${apt.status === 'COMPLETED' ? 'bg-lime' :
                                                        apt.status === 'CANCELLED' ? 'bg-red-500' :
                                                            'bg-blue-500'
                                                        }`}>
                                                        {getStatusIcon(apt.status)}
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-4 mb-2">
                                                        <div>
                                                            <h3 className="text-title text-text font-semibold mb-1">
                                                                {apt.doctorId?.name || 'Unknown Doctor'}
                                                            </h3>
                                                            <p className="text-body text-primary font-medium">
                                                                {apt.doctorId?.specialization || 'Specialist'}
                                                            </p>
                                                        </div>
                                                        <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-pill text-meta font-semibold border ${getStatusColor(apt.status)}`}>
                                                            {getStatusIcon(apt.status)}
                                                            {apt.status}
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
                                                        <div className="flex items-center gap-2 text-slate">
                                                            <div className="w-8 h-8 rounded-card bg-primary/10 flex items-center justify-center flex-shrink-0">
                                                                <Calendar className="w-4 h-4 text-primary" />
                                                            </div>
                                                            <div>
                                                                <p className="text-meta text-gray-500">Date</p>
                                                                <p className="text-body font-medium text-text">
                                                                    {new Date(apt.date).toLocaleDateString('en-US', {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                        year: 'numeric'
                                                                    })}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 text-slate">
                                                            <div className="w-8 h-8 rounded-card bg-blue-50 flex items-center justify-center flex-shrink-0">
                                                                <Clock className="w-4 h-4 text-blue-600" />
                                                            </div>
                                                            <div>
                                                                <p className="text-meta text-gray-500">Time</p>
                                                                <p className="text-body font-medium text-text">{apt.time}</p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 text-slate">
                                                            <div className="w-8 h-8 rounded-card bg-lime/20 flex items-center justify-center flex-shrink-0">
                                                                <MapPin className="w-4 h-4 text-primary-dark" />
                                                            </div>
                                                            <div>
                                                                <p className="text-meta text-gray-500">Location</p>
                                                                <p className="text-body font-medium text-text">In-Hospital</p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {apt.notes && (
                                                        <div className="mt-4 p-3 bg-gradient-soft rounded-card">
                                                            <p className="text-meta text-slate">
                                                                <span className="font-semibold text-text">Notes:</span> {apt.notes}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {(apt.status === 'CONFIRMED' || apt.status === 'BOOKED') && (
                                                <div className="flex flex-col gap-2 lg:items-end">
                                                    <button
                                                        onClick={() => handleReschedule(apt)}
                                                        className="px-6 py-3 bg-white border border-gray-200 text-slate rounded-pill font-medium hover:bg-gray-50 transition-colors"
                                                    >
                                                        Reschedule
                                                    </button>
                                                    <button
                                                        onClick={() => handleCancelAppointment(apt._id)}
                                                        className="px-6 py-3 bg-red-50 border border-red-200 text-red-600 rounded-pill font-medium hover:bg-red-100 transition-colors"
                                                    >
                                                        Cancel Appointment
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {showRescheduleModal && selectedAppointment && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-large max-w-md w-full shadow-elevated">
                        <div className="bg-gradient-hero text-white p-6 rounded-t-large">
                            <h2 className="text-heading font-semibold">Reschedule Appointment</h2>
                            <p className="text-white/80 mt-1">Choose a new date and time</p>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="p-4 bg-gradient-soft rounded-card">
                                <p className="text-meta text-slate mb-1">Doctor</p>
                                <p className="text-body font-semibold text-text">{selectedAppointment.doctorId?.name}</p>
                                <p className="text-meta text-primary">{selectedAppointment.doctorId?.specialization}</p>
                            </div>

                            <div>
                                <label className="block text-body font-medium text-text mb-2">
                                    Select New Date
                                </label>
                                <input
                                    type="date"
                                    value={rescheduleDate}
                                    onChange={(e) => setRescheduleDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-card text-body focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-body font-medium text-text mb-2">
                                    Select New Time
                                </label>
                                <select
                                    value={rescheduleTime}
                                    onChange={(e) => setRescheduleTime(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-card text-body focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                >
                                    <option value="">Choose a time</option>
                                    <option value="09:00 AM">09:00 AM</option>
                                    <option value="10:00 AM">10:00 AM</option>
                                    <option value="11:00 AM">11:00 AM</option>
                                    <option value="12:00 PM">12:00 PM</option>
                                    <option value="02:00 PM">02:00 PM</option>
                                    <option value="03:00 PM">03:00 PM</option>
                                    <option value="04:00 PM">04:00 PM</option>
                                    <option value="05:00 PM">05:00 PM</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowRescheduleModal(false)}
                                    className="flex-1 px-6 py-3 bg-white border border-gray-200 text-slate rounded-pill font-medium hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleRescheduleSubmit}
                                    className="flex-1 px-6 py-3 bg-gradient-hero text-white rounded-pill font-medium hover:shadow-primary transition-all"
                                >
                                    Confirm Reschedule
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyAppointments;
