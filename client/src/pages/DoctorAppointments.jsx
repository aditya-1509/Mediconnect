import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [notes, setNotes] = useState('');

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

    const handleMarkComplete = async (id) => {
        try {
            await api.put(`/appointments/${id}`, {
                status: 'COMPLETED',
                notes: notes
            });
            setSelectedAppt(null);
            setNotes('');
            fetchAppointments();
        } catch (error) {
            alert('Failed to update appointment');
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
            <h1 className="text-3xl font-bold mb-8">Manage Appointments</h1>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {appointments.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No appointments found</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date & Time</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {appointments.map((apt) => (
                                    <tr key={apt._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="font-medium">{apt.patientId?.name || 'Unknown'}</div>
                                            {apt.notes && <div className="text-sm text-gray-500">Notes: {apt.notes}</div>}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm">
                                                {new Date(apt.date).toLocaleDateString()}
                                            </div>
                                            <div className="text-sm font-medium">{apt.time}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${apt.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                    apt.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                                                        apt.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {apt.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {apt.status !== 'COMPLETED' && apt.status !== 'CANCELLED' && (
                                                <button
                                                    onClick={() => setSelectedAppt(apt)}
                                                    className="text-primary hover:text-blue-700 text-sm font-medium"
                                                >
                                                    Mark Complete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Complete Appointment Modal */}
            {selectedAppt && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full">
                        <h3 className="text-xl font-bold mb-4">Complete Appointment</h3>
                        <p className="mb-4">Patient: {selectedAppt.patientId?.name}</p>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Add notes about the consultation..."
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none mb-4"
                        />
                        <div className="flex gap-4">
                            <button
                                onClick={() => handleMarkComplete(selectedAppt._id)}
                                className="flex-1 bg-primary text-white py-2 rounded-lg font-semibold hover:bg-blue-700"
                            >
                                Complete
                            </button>
                            <button
                                onClick={() => { setSelectedAppt(null); setNotes(''); }}
                                className="px-6 py-2 border border-gray-300 rounded-lg font-semibold hover:bg-gray-100"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorAppointments;
