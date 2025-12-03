import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios.js';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                try {
                    const decoded = jwtDecode(token);
                    if (decoded.exp * 1000 > Date.now()) {
                        setUser({ id: decoded.userId, role: decoded.role, name: 'User' });
                    } else {
                        try {
                            const { data } = await api.post('/auth/refresh');
                            localStorage.setItem('accessToken', data.accessToken);
                            const newDecoded = jwtDecode(data.accessToken);
                            setUser({ id: newDecoded.userId, role: newDecoded.role, name: 'User' });
                        } catch (e) {
                            localStorage.removeItem('accessToken');
                        }
                    }
                } catch (error) {
                    console.error("Auth init failed", error);
                    localStorage.removeItem('accessToken');
                }
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    const login = (token, userData) => {
        localStorage.setItem('accessToken', token);
        setUser(userData);
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) {
            console.error("Logout failed", e);
        }
        localStorage.removeItem('accessToken');
        setUser(null);
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
