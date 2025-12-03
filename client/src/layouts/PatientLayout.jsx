import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LayoutDashboard, Calendar, Pill, FlaskConical, ShoppingBag } from 'lucide-react';

const PatientLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();

    const menuItems = [
        { path: '/patient/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
        { path: '/patient/appointments', label: 'My Appointments', Icon: Calendar },
        { path: '/patient/prescriptions', label: 'Prescriptions', Icon: Pill },
        { path: '/patient/lab-reports', label: 'Lab Reports', Icon: FlaskConical },
        { path: '/patient/pharmacy', label: 'Pharmacy', Icon: ShoppingBag },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-lg fixed h-full">
                <div className="p-6 border-b">
                    <h1 className="text-2xl font-bold text-primary cursor-pointer" onClick={() => navigate('/')}>
                        MediConnect
                    </h1>
                    <p className="text-sm text-gray-600 mt-2">Welcome, {user?.name || 'Patient'}</p>
                </div>

                <nav className="p-4">
                    {menuItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`w-full text-left px-4 py-3 rounded-lg mb-2 flex items-center gap-3 transition-colors ${isActive(item.path)
                                ? 'bg-primary text-white'
                                : 'text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            <item.Icon className="w-5 h-5" />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="absolute bottom-0 w-64 p-4 border-t">
                    <button
                        onClick={logout}
                        className="w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="ml-64 flex-1 p-8">
                <Outlet />
            </main>
        </div>
    );
};

export default PatientLayout;
