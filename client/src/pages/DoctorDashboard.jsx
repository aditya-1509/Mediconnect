import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';
import { Calendar, CheckCircle, Users } from 'lucide-react';

const DoctorDashboard = () => {
    const [todayAppointments, setTodayAppointments] = useState([]);
    const [stats, setStats] = useState({ total: 0, today: 0, completed: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];
            const { data } = await api.get(`/appointments`);

            const todayAppts = data.data.filter(apt =>
                apt.date && apt.date.split('T')[0] === today
            );

            setTodayAppointments(todayAppts);
            setStats({
                total: data.meta.total,
                today: todayAppts.length,
                completed: data.data.filter(apt => apt.status === 'COMPLETED').length
            });
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Doctor Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm">
                    <Calendar className="w-10 h-10 mb-2 text-primary" />
                    <h3 className="text-gray-600 text-sm font-medium">Today's Appointments</h3>
                    <p className="text-3xl font-bold text-primary">{stats.today}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm">
                    <CheckCircle className="w-10 h-10 mb-2 text-secondary" />
                    <h3 className="text-gray-600 text-sm font-medium">Completed</h3>
                    <p className="text-3xl font-bold text-secondary">{stats.completed}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm">
                    <Users className="w-10 h-10 mb-2 text-accent" />
                    <h3 className="text-gray-600 text-sm font-medium">Total Appointments</h3>
                    <p className="text-3xl font-bold text-accent">{stats.total}</p>
                </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-6">Today's Schedule</h2>
                {todayAppointments.length === 0 ? (
                    <p className="text-gray-500">No appointments today</p>
                ) : (
                    <div className="space-y-4">
                        {todayAppointments.map((apt) => (
                            <div key={apt._id} className="border-l-4 border-primary pl-4 py-3 hover:bg-gray-50 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold text-lg">{apt.patientId?.name || 'Unknown Patient'}</p>
                                        <p className="text-sm text-gray-600">{apt.time}</p>
                                        {apt.notes && <p className="text-sm text-gray-500 mt-1">Notes: {apt.notes}</p>}
                                    </div>
                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${apt.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                        apt.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {apt.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorDashboard;
