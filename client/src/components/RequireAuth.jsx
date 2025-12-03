import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const RequireAuth = ({ children, allowedRoles = [] }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
        const redirectMap = {
            'PATIENT': '/patient/dashboard',
            'DOCTOR': '/doctor/dashboard',
            'ADMIN': '/admin/dashboard'
        };
        return <Navigate to={redirectMap[user.role] || '/'} replace />;
    }

    return children;
};

export default RequireAuth;
