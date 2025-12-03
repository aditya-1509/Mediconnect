import LabTest from '../models/LabTest.js';

export const getLabTests = async (req, res) => {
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

        const labTests = await LabTest.find(query)
            .populate('doctorId', 'name specialization')
            .populate('patientId', 'name')
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await LabTest.countDocuments(query);

        res.json({
            data: labTests,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createLabTest = async (req, res) => {
    try {
        const { patientId, testName, results, notes, appointmentId } = req.body;
        
        const labTest = await LabTest.create({
            patientId,
            doctorId: req.user.userId,
            testName,
            results,
            notes,
            appointmentId,
            fileUrl: req.file?.path
        });

        res.status(201).json(labTest);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
