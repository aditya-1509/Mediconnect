import React, { useState, useEffect } from 'react';
import { Search, MapPin } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axios';
import DoctorCard from '../components/doctors/DoctorCard';
import DoctorFilters from '../components/doctors/DoctorFilters';
import DoctorPagination from '../components/doctors/DoctorPagination';

const DoctorDirectory = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSpecialization, setSelectedSpecialization] = useState('');
    const [sortBy, setSortBy] = useState('');

    const page = parseInt(searchParams.get('page')) || 1;

    const specializations = [
        'Cardiology', 'Dermatology', 'Neurology', 'Pediatrics', 'Orthopedics',
        'General Medicine', 'Psychiatry', 'Oncology', 'ENT', 'Ophthalmology',
        'Gastroenterology', 'Pulmonology', 'Nephrology', 'Urology', 'Dentistry'
    ];

    useEffect(() => {
        const specializationParam = searchParams.get('specialization');
        if (specializationParam) {
            setSelectedSpecialization(specializationParam);
        }
    }, [searchParams]);

    useEffect(() => {
        fetchDoctors();
        window.scrollTo(0, 0);
    }, [page, searchQuery, selectedSpecialization, sortBy]);

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page,
                limit: 10,
                ...(searchQuery && { search: searchQuery }),
                ...(selectedSpecialization && { specialization: selectedSpecialization }),
                ...(sortBy && { sort: sortBy })
            });

            const response = await api.get(`/doctors?${params}`);
            setDoctors(response.data.data);
            setMeta(response.data.meta);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const query = formData.get('search');
        setSearchQuery(query);
        setSearchParams({ page: 1 });
    };

    const handleFilterChange = (spec) => {
        setSelectedSpecialization(spec);
        setSearchParams({ page: 1 });
    };

    const handlePageChange = (newPage) => {
        setSearchParams({ page: newPage });
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedSpecialization('');
        setSortBy('');
        setSearchParams({ page: 1 });
    };

    return (
        <div className="min-h-screen bg-background flex flex-col font-sans text-slate-900">
            <Navbar />

            <div className="flex-grow pt-24 pb-12 px-6">
                <div className="container mx-auto max-w-7xl">

                    {/* Header & Search */}
                    <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
                        <div>
                            <h1 className="text-4xl font-bold text-slate-900 mb-2">Find Your Doctor</h1>
                            <p className="text-gray-600 text-lg">Book appointments with the best specialists in your city.</p>
                        </div>

                        <form onSubmit={handleSearch} className="w-full md:w-auto flex-1 max-w-xl relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                name="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search doctors, clinics, hospitals, etc."
                                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none shadow-sm transition-all"
                            />
                        </form>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Sidebar Filters */}
                        <div className="lg:w-1/4">
                            <DoctorFilters
                                specializations={specializations}
                                selectedSpecialization={selectedSpecialization}
                                onSpecializationChange={handleFilterChange}
                                onReset={handleResetFilters}
                            />
                        </div>

                        {/* Main Content */}
                        <div className="flex-1">
                            {/* Results Header */}
                            <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                                <p className="font-semibold text-gray-700">
                                    Showing <span className="text-primary">{meta.total}</span> Doctors
                                    {selectedSpecialization && <span> in <span className="text-primary">{selectedSpecialization}</span></span>}
                                </p>
                                <select
                                    className="border-none bg-transparent font-medium text-gray-600 focus:ring-0 cursor-pointer hover:text-primary transition"
                                    onChange={(e) => { setSortBy(e.target.value); setSearchParams({ page: 1 }); }}
                                    value={sortBy}
                                >
                                    <option value="">Sort by: Relevance</option>
                                    <option value="fees:asc">Price: Low to High</option>
                                    <option value="fees:desc">Price: High to Low</option>
                                    <option value="rating:desc">Rating: High to Low</option>
                                    <option value="experienceYears:desc">Experience: High to Low</option>
                                </select>
                            </div>

                            {/* Doctor List */}
                            {loading ? (
                                <div className="space-y-6">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 h-64 animate-pulse"></div>
                                    ))}
                                </div>
                            ) : doctors.length > 0 ? (
                                <div className="space-y-6">
                                    {doctors.map(doctor => (
                                        <DoctorCard key={doctor._id} doctor={doctor} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
                                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Search className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">No doctors found</h3>
                                    <p className="text-gray-500">Try adjusting your filters or search query.</p>
                                    <button
                                        onClick={() => setSearchParams({})}
                                        className="mt-4 text-primary font-semibold hover:underline"
                                    >
                                        Clear all filters
                                    </button>
                                </div>
                            )}

                            {/* Pagination */}
                            <DoctorPagination
                                currentPage={page}
                                totalPages={meta.totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default DoctorDirectory;
