import express from 'express';
import pdfService from '../services/pdfService.js';
import Shift from '../models/Shift.js';
import Employee from '../models/Employee.js';

const router = express.Router();

// POST /api/pdf/roster - Generate roster PDF
router.post('/roster', async (req, res) => {
    try {
        const { options = {} } = req.body;

        // Fetch shifts and employees from database
        const [shifts, employees] = await Promise.all([
            Shift.find().populate('employeeId', 'name position'),
            Employee.find()
        ]);

        if (shifts.length === 0) {
            return res.status(400).json({ error: 'No shifts found to generate PDF' });
        }

        // Convert populated shifts to plain objects for PDF generation
        const plainShifts = shifts.map(shift => ({
            id: shift._id,
            employeeId: shift.employeeId ? shift.employeeId._id : null,
            day: shift.day,
            startTime: shift.startTime,
            endTime: shift.endTime,
            status: shift.status
        }));

        const plainEmployees = employees.map(emp => ({
            id: emp._id,
            _id: emp._id,
            name: emp.name,
            position: emp.position,
            notificationPreference: emp.notificationPreference
        }));

        console.log(`📄 Generating PDF for ${plainShifts.length} shifts and ${plainEmployees.length} employees`);

        const result = await pdfService.generateRosterPDF(plainShifts, plainEmployees, options);

        if (!result.success) {
            return res.status(500).json({ error: result.error });
        }

        // Set response headers for PDF download
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${result.fileName}"`,
            'Content-Length': result.buffer.length,
            'Cache-Control': 'no-cache'
        });

        res.send(result.buffer);
    } catch (error) {
        console.error('Error generating roster PDF:', error);
        res.status(500).json({ error: 'Failed to generate PDF' });
    }
});

// POST /api/pdf/roster/preview - Generate roster PDF preview (inline)
router.post('/roster/preview', async (req, res) => {
    try {
        const { options = {} } = req.body;

        // Fetch shifts and employees from database
        const [shifts, employees] = await Promise.all([
            Shift.find().populate('employeeId', 'name position'),
            Employee.find()
        ]);

        if (shifts.length === 0) {
            return res.status(400).json({ error: 'No shifts found to generate PDF' });
        }

        // Convert populated shifts to plain objects for PDF generation
        const plainShifts = shifts.map(shift => ({
            id: shift._id,
            employeeId: shift.employeeId ? shift.employeeId._id : null,
            day: shift.day,
            startTime: shift.startTime,
            endTime: shift.endTime,
            status: shift.status
        }));

        const plainEmployees = employees.map(emp => ({
            id: emp._id,
            _id: emp._id,
            name: emp.name,
            position: emp.position,
            notificationPreference: emp.notificationPreference
        }));

        const result = await pdfService.generateRosterPDF(plainShifts, plainEmployees, options);

        if (!result.success) {
            return res.status(500).json({ error: result.error });
        }

        // Set response headers for PDF preview (inline)
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'inline',
            'Content-Length': result.buffer.length,
            'Cache-Control': 'no-cache'
        });

        res.send(result.buffer);
    } catch (error) {
        console.error('Error generating roster PDF preview:', error);
        res.status(500).json({ error: 'Failed to generate PDF preview' });
    }
});

// GET /api/pdf/status - Get PDF service status
router.get('/status', async (req, res) => {
    try {
        const status = pdfService.getServiceStatus();
        res.json({
            success: true,
            status
        });
    } catch (error) {
        console.error('Error getting PDF service status:', error);
        res.status(500).json({ error: 'Failed to get PDF service status' });
    }
});

// POST /api/pdf/cleanup - Clean up temporary PDF files
router.post('/cleanup', async (req, res) => {
    try {
        const { maxAge } = req.body;
        const result = await pdfService.cleanupTempFiles(maxAge);
        
        if (result.success) {
            res.json({
                success: true,
                message: `Cleaned up ${result.cleanedCount} temporary files`,
                cleanedCount: result.cleanedCount
            });
        } else {
            res.status(500).json({ error: result.error });
        }
    } catch (error) {
        console.error('Error cleaning up PDF files:', error);
        res.status(500).json({ error: 'Failed to clean up PDF files' });
    }
});

// POST /api/pdf/analytics - Generate enhanced analytical PDF
router.post('/analytics', async (req, res) => {
    try {
        const { options = {} } = req.body;

        // Fetch shifts and employees with additional details
        const [shifts, employees] = await Promise.all([
            Shift.find().populate('employeeId', 'name position email'),
            Employee.find()
        ]);

        if (shifts.length === 0) {
            return res.status(400).json({ error: 'No shifts found to generate analytical PDF' });
        }

        // Convert populated shifts to plain objects for PDF generation
        const plainShifts = shifts.map(shift => ({
            id: shift._id,
            employeeId: shift.employeeId ? shift.employeeId._id : null,
            day: shift.day,
            startTime: shift.startTime,
            endTime: shift.endTime,
            status: shift.status,
            position: shift.position
        }));

        const plainEmployees = employees.map(emp => ({
            id: emp._id,
            _id: emp._id,
            name: emp.name,
            position: emp.position,
            email: emp.email,
            notificationPreference: emp.notificationPreference
        }));

        console.log(`📊 Generating analytical PDF for ${plainShifts.length} shifts and ${plainEmployees.length} employees`);

        const result = await pdfService.generateAnalyticalPDF(plainShifts, plainEmployees, options);

        if (!result.success) {
            return res.status(500).json({ error: result.error });
        }

        // Set response headers for PDF download
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${result.fileName}"`,
            'Content-Length': result.buffer.length,
            'Cache-Control': 'no-cache',
            'X-Report-Type': 'analytical',
            'X-Report-Metadata': JSON.stringify(result.metadata)
        });

        res.send(result.buffer);
    } catch (error) {
        console.error('Error generating analytical PDF:', error);
        res.status(500).json({ error: 'Failed to generate analytical PDF' });
    }
});

// POST /api/pdf/custom - Generate custom PDF from provided data
router.post('/custom', async (req, res) => {
    try {
        const { shifts, employees, options = {} } = req.body;

        if (!shifts || !Array.isArray(shifts)) {
            return res.status(400).json({ error: 'shifts array is required' });
        }

        if (!employees || !Array.isArray(employees)) {
            return res.status(400).json({ error: 'employees array is required' });
        }

        console.log(`📄 Generating custom PDF for ${shifts.length} shifts and ${employees.length} employees`);

        const result = await pdfService.generateRosterPDF(shifts, employees, options);

        if (!result.success) {
            return res.status(500).json({ error: result.error });
        }

        // Set response headers for PDF download
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${result.fileName}"`,
            'Content-Length': result.buffer.length,
            'Cache-Control': 'no-cache'
        });

        res.send(result.buffer);
    } catch (error) {
        console.error('Error generating custom PDF:', error);
        res.status(500).json({ error: 'Failed to generate custom PDF' });
    }
});

export default router;