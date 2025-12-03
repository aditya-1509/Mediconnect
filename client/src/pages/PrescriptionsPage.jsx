import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';
import Sidebar from '../components/Sidebar.jsx';
import { Pill, Calendar, User, FileText, Download } from 'lucide-react';

const PrescriptionsPage = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPrescriptions();
    }, []);

    const fetchPrescriptions = async () => {
        try {
            const { data } = await api.get('/prescriptions');
            setPrescriptions(data.data);
        } catch (error) {
            console.error('Failed to fetch prescriptions', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen bg-gray-50">
                <Sidebar activeItem="Prescriptions" />
                <div className="flex-1 flex justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar activeItem="Prescriptions" />

            <div className="flex-1 overflow-y-auto p-8">
                <div className="space-y-6">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-text">My Prescriptions</h1>
                        <p className="text-gray-600">View and download your digital prescriptions</p>
                    </div>

                    {prescriptions.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                            <Pill className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Prescriptions</h3>
                            <p className="text-gray-500">You don't have any prescriptions yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {prescriptions.map((pres) => (
                                <div key={pres._id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow border border-gray-100">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-sage-light p-3 rounded-lg">
                                                <FileText className="w-6 h-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-text">Dr. {pres.doctorId?.name}</h3>
                                                <p className="text-sm text-gray-500">{pres.doctorId?.specialization}</p>
                                            </div>
                                        </div>
                                        <span className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                                            {new Date(pres.date).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        {pres.medications.map((med, idx) => (
                                            <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                                <Pill className="w-4 h-4 text-secondary mt-1" />
                                                <div>
                                                    <p className="font-semibold text-text text-sm">{med.name}</p>
                                                    <p className="text-xs text-gray-600">{med.dosage} • {med.duration}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                        <p className="text-sm text-gray-500 italic">
                                            {pres.notes ? `Note: ${pres.notes}` : 'No additional notes'}
                                        </p>
                                        <button className="text-primary hover:text-green-dark font-medium text-sm flex items-center gap-1 transition">
                                            <Download className="w-4 h-4" />
                                            Download PDF
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PrescriptionsPage;
