import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HowItWorks from '../components/HowItWorks.jsx';
import Footer from '../components/Footer.jsx';
import api from '../api/axios.js';
import { Hospital, Brain, Bone, Stethoscope, Scan, Heart, BrainCircuit, Eye, Baby, Search, ArrowRight } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [docsRes, deptsRes] = await Promise.all([
                    api.get('/doctors?limit=6&sort=rating:desc'),
                    api.get('/departments?limit=8')
                ]);
                setDoctors(docsRes.data.data);
                setDepartments(deptsRes.data.data);
            } catch (error) {
                console.error("Failed to fetch landing data", error);
            }
        };
        fetchData();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/doctors?search=${searchQuery}`);
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Navigation */}
            <nav className="bg-white shadow-sm sticky top-0 z-50">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Hospital className="w-8 h-8 text-primary" />
                            <span className="text-2xl font-bold text-text">MediConnect</span>
                        </div>
                        <div className="hidden md:flex items-center gap-8">
                            <a href="/" className="text-text hover:text-primary font-medium transition">Home</a>
                            <a href="/doctors" className="text-text hover:text-primary font-medium transition">Services</a>
                            <a href="/doctors" className="text-text hover:text-primary font-medium transition">Doctors</a>
                            <a href="#" className="text-text hover:text-primary font-medium transition">Blog</a>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={() => navigate('/login')} className="text-primary font-semibold hover:text-green-dark transition">Login</button>
                            <button onClick={() => navigate('/signup')} className="bg-accent text-white px-6 py-2 rounded-lg font-semibold hover:bg-opacity-90 transition">Signup</button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative overflow-hidden">
                <div className="container mx-auto px-6 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <div className="space-y-6">
                            <h1 className="text-5xl font-bold text-text leading-tight">
                                Welcome to <span className="text-primary">MediConnect</span>:<br />
                                Your Partner for a<br />
                                Healthier, Happier<br />
                                Future
                            </h1>
                            <p className="text-lg text-gray-600">
                                Connect with your family and improve your future. Access quality healthcare anytime, anywhere.
                            </p>

                            {/* Search Bar */}
                            <form onSubmit={handleSearch} className="flex gap-3 max-w-md">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search doctors, specializations..."
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                </div>
                                <button type="submit" className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-dark transition">
                                    Search
                                </button>
                            </form>

                            <div className="flex gap-4">
                                <button onClick={() => navigate('/signup')} className="bg-sage-light text-primary px-6 py-3 rounded-lg font-semibold hover:bg-opacity-80 transition">
                                    Get Started
                                </button>
                                <button onClick={() => navigate('/doctors')} className="bg-beige text-text px-6 py-3 rounded-lg font-semibold hover:bg-opacity-80 transition">
                                    Learn More
                                </button>
                            </div>
                        </div>

                        {/* Right Image */}
                        <div className="relative">
                            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                                <img
                                    src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800"
                                    alt="Healthcare professionals"
                                    className="w-full h-[500px] object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <HowItWorks />

            {/* Doctor Directory Preview */}
            <section className="py-16 bg-sage-light">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-text mb-3">Doctor Directory Preview</h2>
                        <p className="text-gray-600">MediConnect, your partner for a healthier, happier future.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {doctors.slice(0, 3).map((doctor) => (
                            <div key={doctor._id} className="bg- rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow">
                                <div className="h-64 bg-gray-200">
                                    {doctor.profilePhoto ? (
                                        <img src={doctor.profilePhoto} alt={doctor.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <Hospital className="w-16 h-16" />
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 text-center">
                                    <h3 className="text-xl font-bold text-text mb-1">{doctor.name}</h3>
                                    <p className="text-secondary font-medium mb-4">{doctor.specialization}</p>
                                    <button
                                        onClick={() => navigate(`/doctors/${doctor._id}`)}
                                        className="w-full bg-secondary text-white py-2 rounded-lg font-semibold hover:bg-primary transition"
                                    >
                                        View Profile
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Departments */}
            <section className="py-16 container mx-auto px-6">
                <h2 className="text-3xl font-bold text-center mb-12 text-text">Our Departments</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {departments.map((dept) => {
                        const iconMap = {
                            'Neurology': Brain,
                            'Orthopedics': Bone,
                            'General Medicine': Stethoscope,
                            'Dermatology': Scan,
                            'Cardiology': Heart,
                            'Psychiatry': BrainCircuit,
                            'Ophthalmology': Eye,
                            'Pediatrics': Baby
                        };

                        const IconComponent = iconMap[dept.name] || Hospital;

                        return (
                            <div
                                key={dept._id}
                                onClick={() => navigate(`/doctors?specialization=${encodeURIComponent(dept.name)}`)}
                                className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 text-center cursor-pointer group border border-gray-100 hover:border-primary"
                            >
                                <div className="flex justify-center mb-4">
                                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                                        <IconComponent className="w-8 h-8 text-red-500 group-hover:scale-110 transition-transform" />
                                    </div>
                                </div>
                                <h3 className="font-semibold text-sm text-text group-hover:text-primary transition-colors">{dept.name}</h3>
                            </div>
                        );
                    })}
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default LandingPage;
