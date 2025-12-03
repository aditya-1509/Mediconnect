import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios.js';
import {
    Activity,
    Calendar,
    FileText,
    FlaskConical,
    Pill,
    LogOut
} from 'lucide-react';

const Sidebar = ({ activeItem }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [userData, setUserData] = useState({ name: '', id: '' });

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const { data } = await api.get('/auth/me');
            setUserData({
                name: data.user.name,
                id: data.user._id.slice(-4)
            });
        } catch (error) {
            console.error('Failed to fetch user data:', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    const menuItems = [
        { name: 'Dashboard', icon: Activity, path: '/patient/dashboard' },
        { name: 'My Appointments', icon: Calendar, path: '/patient/appointments' },
        { name: 'Prescriptions', icon: FileText, path: '/patient/prescriptions' },
        { name: 'Lab Reports', icon: FlaskConical, path: '/patient/lab-reports' },
        { name: 'Pharmacy', icon: Pill, path: '/pharmacy' }
    ];

    const getInitials = (name) => {
        return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
    };

    return (
        <div className="w-56 bg-white h-screen flex flex-col shadow-elevated border-r border-gray-100">
            <div className="p-4 border-b border-gray-100">
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-gradient-hero flex items-center justify-center text-white font-semibold shadow-soft">
                        <Activity className="w-4 h-4" />
                    </div>
                    <div>
                        <h1 className="text-lg font-display font-semibold bg-gradient-hero bg-clip-text text-transparent">
                            MediConnect
                        </h1>
                        <p className="text-xs text-slate">Healthcare Platform</p>
                    </div>
                </div>

                <div className="bg-gradient-soft rounded-lg p-3 border border-gray-100">
                    <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full bg-gradient-hero flex items-center justify-center text-white font-semibold text-sm shadow-soft">
                            {getInitials(userData.name || 'User')}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-text">{userData.name || 'Loading...'}</p>
                            <p className="text-xs text-slate">Patient ID: #{userData.id || '...'}</p>
                        </div>
                    </div>
                </div>
            </div>

            <nav className="flex-1 py-4 px-3 space-y-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.name === activeItem;
                    return (
                        <button
                            key={item.name}
                            onClick={() => navigate(item.path)}
                            className={`
                                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                                transition-all duration-300 ease-out relative overflow-hidden group
                                ${isActive
                                    ? 'bg-gradient-hero text-white shadow-apollo'
                                    : 'text-slate hover:bg-sand hover:text-primary-dark'
                                }
                            `}
                        >
                            {isActive && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-lime"></div>
                            )}
                            <div className={`
                                w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                                transition-all duration-300
                                ${isActive
                                    ? 'bg-white/20'
                                    : 'bg-primary/5 group-hover:bg-primary/10'
                                }
                            `}>
                                <Icon className={`w-4 h-4 transition-transform duration-300 ${isActive ? '' : 'group-hover:scale-110'}`} />
                            </div>
                            <div className="flex-1">
                                <span className={`text-sm font-medium ${isActive ? 'font-semibold' : ''}`}>
                                    {item.name}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </nav>

            <div className="p-3 border-t border-gray-100">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                        bg-red-50 text-red-600 hover:bg-red-100 
                        transition-all duration-300 group"
                >
                    <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0 group-hover:bg-red-200 transition-colors">
                        <LogOut className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
