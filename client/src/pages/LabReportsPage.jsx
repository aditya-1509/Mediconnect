import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';
import Sidebar from '../components/Sidebar.jsx';
import { FlaskConical, Calendar, FileText, Download, Activity } from 'lucide-react';

const LabReportsPage = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const { data } = await api.get('/labtests');
            setReports(data.data);
        } catch (error) {
            console.error('Failed to fetch lab reports', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen bg-gray-50">
                <Sidebar activeItem="Lab Reports" />
                <div className="flex-1 flex justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar activeItem="Lab Reports" />

            <div className="flex-1 overflow-y-auto p-8">
                <div className="space-y-6">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-text">Lab Reports</h1>
                        <p className="text-gray-600">Access your medical test results and reports</p>
                    </div>

                    {reports.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                            <FlaskConical className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Lab Reports</h3>
                            <p className="text-gray-500">Your lab test results will appear here.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {reports.map((report) => (
                                <div key={report._id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                        <div className="bg-accent bg-opacity-10 p-4 rounded-full">
                                            <Activity className="w-6 h-6 text-accent" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-text">{report.testName}</h3>
                                            <p className="text-sm text-gray-600">Prescribed by Dr. {report.doctorId?.name}</p>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(report.date).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex-1 w-full md:w-auto bg-gray-50 p-4 rounded-lg">
                                        <p className="text-sm font-semibold text-gray-700 mb-1">Result Summary:</p>
                                        <p className="text-sm text-gray-600">{report.results}</p>
                                    </div>

                                    <button className="w-full md:w-auto bg-white border border-gray-300 text-text px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2">
                                        <Download className="w-4 h-4" />
                                        Download Report
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LabReportsPage;
