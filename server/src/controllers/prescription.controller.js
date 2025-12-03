import Prescription from '../models/Prescription.js';

export const getPrescriptions = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const userId = req.user.userId;
        const role = req.user.role;

        const query = {};
        if (role === 'PATIENT') {
            query.patientId = userId;
        } else if (role === 'DOCTOR') {
            query.doctorId = userId;
        }

        const prescriptions = await Prescription.find(query)
            .populate('doctorId', 'name specialization')
            .populate('patientId', 'name')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Prescription.countDocuments(query);

        res.json({
            data: prescriptions,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getPrescriptionById = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate('doctorId', 'name specialization')
            .populate('patientId', 'name');

        if (!prescription) {
            return res.status(404).json({ message: 'Prescription not found' });
        }

        const userId = req.user.userId;
        const role = req.user.role;
        
        if (role === 'PATIENT' && prescription.patientId._id.toString() !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        if (role === 'DOCTOR' && prescription.doctorId._id.toString() !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(prescription);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createPrescription = async (req, res) => {
    try {
        const { patientId, medications, notes, appointmentId } = req.body;
        
        const prescription = await Prescription.create({
            patientId,
            doctorId: req.user.userId,
            medications,
            notes,
            appointmentId,
            fileUrl: req.file?.path
        });

        res.status(201).json(prescription);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
