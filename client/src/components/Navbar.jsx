import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Hospital, ArrowLeft, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ showBackButton = false }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const [showDropdown, setShowDropdown] = useState(false);

    const handleBack = () => {
        navigate(-1);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
        setShowDropdown(false);
    };

    return (
        <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
            <div className="container mx-auto px-6 py-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        {showBackButton && (
                            <button
                                onClick={handleBack}
                                className="flex items-center gap-2 text-gray-600 hover:text-primary transition font-medium"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                Back
                            </button>
                        )}
                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                            <div className="bg-primary/10 p-2 rounded-lg">
                                <Hospital className="w-6 h-6 text-primary" />
                            </div>
                            <span className="text-2xl font-bold text-primary tracking-tight">MediConnect</span>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
                        <a href="/" className="hover:text-primary transition">Home</a>
                        <a href="/doctors" className="text-primary font-semibold">Find Doctors</a>
                        <a href="/pharmacy" className="hover:text-primary transition">Pharmacy</a>
                    </div>

                    <div className="flex items-center gap-4">
                        {user ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    className="flex items-center gap-2 text-gray-700 hover:text-primary transition font-medium"
                                >
                                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                        <User className="w-4 h-4 text-primary" />
                                    </div>
                                    <span>{user.name}</span>
                                    <ChevronDown className="w-4 h-4" />
                                </button>

                                {showDropdown && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 animate-in fade-in slide-in-from-top-2">
                                        <button
                                            onClick={() => {
                                                navigate(user.role === 'DOCTOR' ? '/doctor/dashboard' : '/patient/dashboard');
                                                setShowDropdown(false);
                                            }}
                                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                        >
                                            <User className="w-4 h-4" />
                                            Dashboard
                                        </button>
                                        <button
                                            onClick={() => {
                                                navigate('/settings');
                                                setShowDropdown(false);
                                            }}
                                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                        >
                                            <Settings className="w-4 h-4" />
                                            Settings
                                        </button>
                                        <div className="h-px bg-gray-100 my-1" />
                                        <button
                                            onClick={handleLogout}
                                            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <button onClick={() => navigate('/login')} className="text-gray-600 font-medium hover:text-primary transition">Login</button>
                                <button onClick={() => navigate('/signup')} className="bg-primary text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-secondary transition shadow-sm">
                                    Sign Up
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
