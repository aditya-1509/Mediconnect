import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';
import CartItem from '../models/CartItem.js';
import PharmacyOrder from '../models/PharmacyOrder.js';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const generateTokens = (userId, role) => {
    const accessToken = jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    return { accessToken, refreshToken };
};

export const signup = async (req, res) => {
    console.log('Signup Request Received:', req.body);
    try {
        const schema = z.object({
            name: z.string().min(2, "Name must be at least 2 characters"),
            email: z.string().email("Invalid email address").optional().or(z.literal('')),
            phone: z.string().min(10, "Phone number must be at least 10 digits").optional().or(z.literal('')),
            password: z.string().min(6, "Password must be at least 6 characters"),
            role: z.enum(['PATIENT', 'DOCTOR', 'ADMIN']).default('PATIENT')
        });

        const validated = schema.parse(req.body);
        console.log('Validation Passed:', validated);

        if (!validated.email && !validated.phone) {
            console.warn(' Missing email and phone');
            return res.status(400).json({ message: 'Either email or phone is required' });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: validated.email || 'nomatch' },
                { phone: validated.phone || 'nomatch' }
            ]
        });

        if (existingUser) {
            console.warn('User already exists:', existingUser._id);
            if (validated.email && existingUser.email === validated.email) {
                return res.status(400).json({ message: 'Email already registered. Please use a different email or login.' });
            }
            if (validated.phone && existingUser.phone === validated.phone) {
                return res.status(400).json({ message: 'Phone number already registered. Please use a different number or login.' });
            }
        }

        console.log('🔹 Creating User in DB...');
        const user = await User.create(validated);
        console.log('User Created:', user._id);

        console.log('🔹 Generating Tokens...');
        const { accessToken, refreshToken } = generateTokens(user._id, user.role);

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        console.log(' Signup Successful, sending response.');
        res.status(201).json({
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('🔥 Signup Error:', error);
        if (error instanceof z.ZodError) {
            return res.status(400).json({ message: 'Invalid input data', errors: error.errors });
        }
        res.status(500).json({ 
            message: 'Internal Server Error during signup', 
            error: process.env.NODE_ENV === 'development' ? error.message : undefined 
        });
    }
};

export const login = async (req, res) => {
    try {
        const schema = z.object({
            identifier: z.string(),
            password: z.string()
        });
        const { identifier, password } = schema.parse(req.body);

        const user = await User.findOne({
            $or: [{ email: identifier }, { phone: identifier }]
        }).select('+password');

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const { accessToken, refreshToken } = generateTokens(user._id, user.role);

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                role: user.role
            }
        });
    } catch (error) {
        res.status(400).json({ message: error.message || 'Login failed' });
    }
};

export const refresh = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) return res.status(401).json({ message: 'User not found' });

        const tokens = generateTokens(user._id, user.role);
        
        res.json({ accessToken: tokens.accessToken });
    } catch (error) {
        res.status(403).json({ message: 'Invalid refresh token' });
    }
};

export const updatePassword = async (req, res) => {
    try {
        const schema = z.object({
            oldPassword: z.string().min(1, "Old password is required"),
            newPassword: z.string().min(8, "New password must be at least 8 characters")
        });

        const { oldPassword, newPassword } = schema.parse(req.body);

        if (oldPassword === newPassword) {
            return res.status(400).json({ message: 'New password must be different from old password' });
        }

        const user = await User.findById(req.user.userId).select('+password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await user.comparePassword(oldPassword);
        if (!isMatch) {
            return res.status(400).json({ message: 'Old password is incorrect' });
        }

        user.password = newPassword;
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ message: error.errors[0].message });
        }
        res.status(500).json({ message: 'Failed to update password' });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const userId = req.user.userId;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Cascade delete related data
        await Promise.all([
            Appointment.deleteMany({ $or: [{ patient: userId }, { doctor: userId }] }),
            Prescription.deleteMany({ $or: [{ patient: userId }, { doctor: userId }] }),
            CartItem.deleteMany({ user: userId }),
            PharmacyOrder.deleteMany({ user: userId })
        ]);

        // Delete user
        await User.findByIdAndDelete(userId);

        res.clearCookie('refreshToken');
        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        console.error('Delete account error:', error);
        res.status(500).json({ message: 'Failed to delete account' });
    }
};

export const logout = (req, res) => {
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out' });
};

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch user profile' });
    }
};
