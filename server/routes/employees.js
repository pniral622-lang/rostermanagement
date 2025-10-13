import express from 'express';
import Employee from '../models/Employee.js';

const router = express.Router();

// GET /api/employees - Get all employees
router.get('/', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.json(employees);
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ error: 'Failed to fetch employees' });
    }
});

// GET /api/employees/:id - Get employee by ID
router.get('/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        res.json(employee);
    } catch (error) {
        console.error('Error fetching employee:', error);
        res.status(500).json({ error: 'Failed to fetch employee' });
    }
});

// POST /api/employees - Create new employee
router.post('/', async (req, res) => {
    try {
        const { _id, name, position, notificationPreference, email, password } = req.body;
        
        // Validation
        if (!_id || !name || !position || !notificationPreference) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (!['email', 'sms'].includes(notificationPreference)) {
            return res.status(400).json({ error: 'Invalid notification preference' });
        }

        // Check if employee with this ID already exists
        const existingEmployee = await Employee.findById(_id);
        if (existingEmployee) {
            return res.status(400).json({ error: 'Employee with this ID already exists' });
        }

        const normalizedEmail = (email || `employee${_id}@company.com`).toLowerCase().trim();
        const normalizedPassword = (password && password.trim().length >= 6)
            ? password.trim()
            : `pass@${_id}`;

        const employee = new Employee({
            _id,
            name,
            position,
            notificationPreference,
            email: normalizedEmail,
            password: normalizedPassword
        });

        await employee.save();
        res.status(201).json(employee);
    } catch (error) {
        console.error('Error creating employee:', error);
        res.status(500).json({ error: 'Failed to create employee' });
    }
});

// PUT /api/employees/:id - Update employee
router.put('/:id', async (req, res) => {
    try {
        const { name, position, notificationPreference } = req.body;
        
        // Validation
        if (notificationPreference && !['email', 'sms'].includes(notificationPreference)) {
            return res.status(400).json({ error: 'Invalid notification preference' });
        }

        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            { name, position, notificationPreference },
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        res.json(employee);
    } catch (error) {
        console.error('Error updating employee:', error);
        res.status(500).json({ error: 'Failed to update employee' });
    }
});

// DELETE /api/employees/:id - Delete employee
router.delete('/:id', async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        console.error('Error deleting employee:', error);
        res.status(500).json({ error: 'Failed to delete employee' });
    }
});

export default router;
