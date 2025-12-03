import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import Sidebar from '../components/Sidebar.jsx';
import { Calendar, Pill, FlaskConical, ArrowRight, Clock, MapPin, Star } from 'lucide-react';

const PatientDashboard = () => {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [labTests, setLabTests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState({ name: '', id: '' });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [apptRes, presRes, labRes, userRes] = await Promise.all([
                api.get('/appointments?limit=5&status=CONFIRMED'),
                api.get('/prescriptions?limit=3'),
                api.get('/labtests?limit=3'),
                api.get('/auth/me')
            ]);
            setAppointments(apptRes.data.data);
            setPrescriptions(presRes.data.data);
            setLabTests(labRes.data.data);
            setUserData({
                name: userRes.data.user.name,
                id: userRes.data.user._id.slice(-4)
            });
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen bg-cloud">
                <Sidebar activeItem="Dashboard" />
                <div className="flex-1 flex items-center justify-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            </div>
        );
    }

    const nextAppointment = appointments[0];

    const getInitials = (name) => {
        return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
    };

    const getFirstName = (name) => {
        const firstName = name.split(' ')[0];
        return firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
    };

    return (
        <div className="flex h-screen bg-cloud">
            <Sidebar activeItem="Dashboard" />

            <div className="flex-1 overflow-y-auto">
                <div className="min-h-screen">
                    <div className="bg-gradient-hero text-white px-6 py-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
                        <div className="absolute bottom-0 left-0 w-72 h-72 bg-lime/10 rounded-full blur-3xl -ml-36 -mb-36"></div>

                        <div className="max-w-6xl mx-auto relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h1 className="text-2xl font-display font-semibold mb-1">Welcome, {getFirstName(userData.name || 'User')}</h1>
                                </div>
                                <div className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-pill border border-white/20">
                                    <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-primary font-semibold text-sm">
                                        {getInitials(userData.name || 'User')}
                                    </div>
                                    <div className="text-left">
                                        <p className="font-medium">{userData.name || 'Loading...'}</p>
                                        <p className="text-sm text-white/70">Patient ID: #{userData.id || '...'}</p>
                                    </div>
                                </div>
                            </div>

                            {nextAppointment && (
                                <div className="bg-white/95 backdrop-blur rounded-lg p-4 shadow-apollo mt-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse"></div>
                                        <span className="text-xs font-medium text-primary">Next Appointment</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                                            {nextAppointment.doctorId?.profilePhoto ? (
                                                <img src={nextAppointment.doctorId.profilePhoto} alt={nextAppointment.doctorId.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400 font-semibold">Dr</div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-base text-text font-semibold">{nextAppointment.doctorId?.name || 'Doctor'}</h3>
                                            <p className="text-sm text-slate">{nextAppointment.doctorId?.specialization || 'Specialist'}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-2 text-slate mb-1">
                                                <Clock className="w-4 h-4" />
                                                <span className="text-body font-medium">{nextAppointment.time}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate">
                                                <Calendar className="w-4 h-4" />
                                                <span className="text-meta">{new Date(nextAppointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => navigate('/patient/appointments')}
                                            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors shadow-soft"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="max-w-6xl mx-auto px-6 py-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                            <div className="lg:col-span-2 bg-white rounded-lg p-5 shadow-apollo border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <p className="text-xs text-slate uppercase tracking-wider mb-1">Health Overview</p>
                                        <h2 className="text-lg text-text font-semibold">Your Appointments</h2>
                                    </div>
                                    <span className="inline-flex items-center px-3 py-1.5 rounded-pill bg-primary/10 text-primary text-sm font-semibold">
                                        {appointments.length} Upcoming
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {appointments.slice(0, 3).map((appt, idx) => (
                                        <div
                                            key={appt._id}
                                            onClick={() => navigate('/patient/appointments')}
                                            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group"
                                        >
                                            <div className="w-11 h-11 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                                                {appt.doctorId?.profilePhoto ? (
                                                    <img src={appt.doctorId.profilePhoto} alt={appt.doctorId.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-400 font-semibold">Dr</div>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="text-title text-text font-medium group-hover:text-primary transition-colors">{appt.doctorId?.name || 'Doctor'}</h4>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-pill bg-lime/20 text-primary-dark text-meta font-medium">
                                                        {appt.doctorId?.specialization || 'General'}
                                                    </span>
                                                    <span className="text-meta text-slate flex items-center gap-1">
                                                        <MapPin className="w-3 h-3" />
                                                        In-Hospital
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-body text-text font-semibold">{new Date(appt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                                                <p className="text-meta text-slate">{appt.time}</p>
                                            </div>
                                            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                        </div>
                                    ))}

                                    {appointments.length === 0 && (
                                        <div className="text-center py-12">
                                            <div className="w-20 h-20 rounded-full bg-gray-100 mx-auto mb-4 flex items-center justify-center">
                                                <Calendar className="w-10 h-10 text-gray-400" />
                                            </div>
                                            <h3 className="text-title text-text font-medium mb-2">No upcoming appointments</h3>
                                            <p className="text-body text-slate mb-4">Book your first appointment today!</p>
                                            <button
                                                onClick={() => navigate('/doctors')}
                                                className="px-6 py-3 bg-primary text-white rounded-pill font-medium hover:bg-primary-dark transition-colors shadow-soft"
                                            >
                                                Find a Doctor
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {appointments.length > 3 && (
                                    <button
                                        onClick={() => navigate('/patient/appointments')}
                                        className="w-full mt-6 py-3 text-primary font-medium hover:text-primary-dark transition-colors flex items-center justify-center gap-2"
                                    >
                                        View All Appointments
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            <div className="space-y-5">
                                <div className="bg-white rounded-lg p-4 shadow-apollo border border-gray-100">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                                            <Pill className="w-6 h-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate">Active</p>
                                            <h3 className="text-2xl font-bold text-blue-600">{prescriptions.length}</h3>
                                            <p className="text-sm text-text">Prescriptions</p>
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => navigate('/patient/prescriptions')}
                                            className="text-primary font-medium hover:text-primary-dark transition-colors flex items-center gap-2 text-body"
                                        >
                                            View All
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-gradient-lime rounded-lg p-4 shadow-apollo text-text relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-16 -mt-16"></div>
                                    <div className="relative">
                                        <div className="flex items-center gap-4 mb-4">
                                            <FlaskConical className="w-8 h-8 text-primary-dark" />
                                        </div>
                                        <p className="text-xs text-slate-dark">Available</p>
                                        <h3 className="text-2xl font-bold text-primary-dark">{labTests.length}</h3>
                                        <p className="text-sm text-text mb-3">Lab Reports</p>
                                        <button
                                            onClick={() => navigate('/patient/lab-reports')}
                                            className="text-primary-dark font-medium hover:text-green-dark transition-colors flex items-center gap-2 text-body"
                                        >
                                            View Reports
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-large p-l shadow-apollo border border-gray-100">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-heading text-text font-semibold">Recent Prescriptions</h2>
                                <button
                                    onClick={() => navigate('/patient/prescriptions')}
                                    className="text-primary font-medium hover:text-primary-dark transition-colors flex items-center gap-2"
                                >
                                    View All
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>

                            {prescriptions.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {prescriptions.map(pres => (
                                        <div key={pres._id} className="p-5 rounded-card border border-gray-200 hover:border-primary hover:shadow-soft transition-all cursor-pointer">
                                            <div className="flex items-start gap-3 mb-3">
                                                <div className="w-10 h-10 rounded-card bg-blue-50 flex items-center justify-center flex-shrink-0">
                                                    <Pill className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="text-body font-semibold text-text">{pres.doctorId?.name || 'Doctor'}</h4>
                                                    <p className="text-meta text-slate">{new Date(pres.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                                </div>
                                            </div>
                                            <p className="text-meta text-slate line-clamp-2">{pres.notes || 'No additional notes'}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 bg-gradient-soft rounded-card">
                                    <div className="w-24 h-24 rounded-full bg-white mx-auto mb-4 flex items-center justify-center shadow-soft">
                                        <Pill className="w-12 h-12 text-blue-400" />
                                    </div>
                                    <h3 className="text-title text-text font-medium mb-2">No prescriptions yet</h3>
                                    <p className="text-body text-slate mb-6">Your doctor will add prescriptions after your consultation</p>
                                    <button
                                        onClick={() => navigate('/doctors')}
                                        className="px-6 py-3 bg-primary text-white rounded-pill font-medium hover:bg-primary-dark transition-colors shadow-soft"
                                    >
                                        Book Appointment
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;
