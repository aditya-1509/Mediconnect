import Department from '../models/Department.js';

export const getDepartments = async (req, res) => {
    try {
        const departments = await Department.find();
        res.json({ data: departments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
