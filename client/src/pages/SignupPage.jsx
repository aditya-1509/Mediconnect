import React from 'react';
import AuthForm from '../components/AuthForm';
import { HeartPulse, ShieldCheck } from 'lucide-react';

const SignupPage = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-5xl w-full flex flex-col md:flex-row">
                {/* Left Side - Image & Branding */}
                <div className="md:w-1/2 bg-primary relative p-12 text-white flex flex-col justify-between">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80')] bg-cover bg-center opacity-20"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-8">
                            <HeartPulse className="w-8 h-8" />
                            <span className="text-2xl font-bold">MediConnect</span>
                        </div>
                        <h1 className="text-4xl font-bold leading-tight mb-4">
                            Join our community of <br />
                            health enthusiasts.
                        </h1>
                        <p className="text-sage-light text-lg opacity-90">
                            Create an account to book appointments, manage prescriptions, and access your medical records securely.
                        </p>
                    </div>
                    <div className="relative z-10 mt-12">
                        <div className="flex items-center gap-4 text-sm text-sage-light">
                            <span>© 2024 MediConnect</span>
                            <span>•</span>
                            <span>Privacy Policy</span>
                            <span>•</span>
                            <span>Terms</span>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="md:w-1/2 p-8 md:p-12 bg-white">
                    <div className="max-w-md mx-auto">
                        <div className="inline-flex items-center gap-2 bg-green-50 text-primary px-3 py-1 rounded-full text-xs font-bold mb-4 border border-green-100">
                            <ShieldCheck className="w-3 h-3" />
                            PREMIUM SECURE SIGNUP
                        </div>
                        <h2 className="text-3xl font-bold text-text mb-2">Create Account</h2>
                        <p className="text-gray-500 mb-8">Sign up to get started with your health journey</p>

                        <AuthForm type="signup" />

                        <div className="mt-6 text-center">
                            <p className="text-gray-600">
                                Already have an account?{' '}
                                <a href="/login" className="text-primary font-semibold hover:underline">
                                    Log in
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;
