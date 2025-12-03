import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, ArrowRight, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

const AuthForm = ({ type }) => {
    const isLogin = type === 'login';
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (status.message) setStatus({ type: '', message: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', message: '' });
        setLoading(true);

        try {
            if (isLogin) {
                const { data } = await api.post('/auth/login', {
                    identifier: formData.email || formData.phone,
                    password: formData.password
                });
                login(data.accessToken, data.user);
                navigate(data.user.role === 'DOCTOR' ? '/doctor/dashboard' : data.user.role === 'ADMIN' ? '/admin/dashboard' : '/patient/dashboard');
            } else {
                if (formData.password !== formData.confirmPassword) {
                    throw new Error("Passwords do not match");
                }
                if (formData.password.length < 6) {
                    throw new Error("Password must be at least 6 characters");
                }

                const { data } = await api.post('/auth/signup', {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password
                });

                setStatus({ type: 'success', message: 'Account created successfully! Redirecting...' });

                setTimeout(() => {
                    login(data.accessToken, data.user);
                    navigate('/patient/dashboard');
                }, 1500);
            }
        } catch (err) {
            console.error("Auth Error:", err);
            const message = err.response?.data?.message || err.message || 'Authentication failed. Please check your connection.';
            setStatus({ type: 'error', message });
        } finally {
            if (!status.type === 'success') {
                setLoading(false);
            } else {
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {status.message && (
                <div className={`p-4 rounded-xl flex items-start gap-3 ${status.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'
                    }`}>
                    {status.type === 'error' ? (
                        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    ) : (
                        <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    )}
                    <p className="text-sm font-medium">{status.message}</p>
                </div>
            )}

            {!isLogin && (
                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700 ml-1">Full Name</label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            name="name"
                            required
                            placeholder="John Doe"
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition bg-gray-50 focus:bg-white"
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </div>
                </div>
            )}

            <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 ml-1">Email Address</label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="email"
                        name="email"
                        required={!formData.phone}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition bg-gray-50 focus:bg-white"
                        value={formData.email}
                        onChange={handleChange}
                    />
                </div>
            </div>

            {!isLogin && (
                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700 ml-1">Phone Number</label>
                    <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="tel"
                            name="phone"
                            placeholder="1234567890"
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition bg-gray-50 focus:bg-white"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>
                </div>
            )}

            <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 ml-1">Password</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="password"
                        name="password"
                        required
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition bg-gray-50 focus:bg-white"
                        value={formData.password}
                        onChange={handleChange}
                    />
                </div>
            </div>

            {!isLogin && (
                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700 ml-1">Confirm Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="password"
                            name="confirmPassword"
                            required
                            placeholder="••••••••"
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition bg-gray-50 focus:bg-white"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                        />
                    </div>
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-lg hover:bg-green-dark transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <>
                        {isLogin ? 'Sign In' : 'Create Account'}
                        <ArrowRight className="w-5 h-5" />
                    </>
                )}
            </button>
        </form>
    );
};

export default AuthForm;
