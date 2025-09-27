import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/database.js';
import employeeRoutes from './routes/employees.js';
import shiftRoutes from './routes/shifts.js';
import notificationRoutes from './routes/notifications.js';
import pdfRoutes from './routes/pdf.js';
import historyRoutes from './routes/history.js';
import { autoFillHistoryForDate } from './routes/history.js';
import cron from 'node-cron';
import Shift from './models/Shift.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/employees', employeeRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/history', historyRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Roster Management System API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    // One-time repair: ensure no recurring base shifts are stuck in Available/Emergency state
    (async () => {
        try {
            const candidates = await Shift.find({
                date: null,
                status: { $in: ['Available', 'Emergency'] },
                listedBy: { $ne: null },
                employeeId: null
            });

            if (candidates.length > 0) {
                console.log(`[repair] Found ${candidates.length} recurring shifts with released status; reverting bases to Assigned`);
            }

            for (const s of candidates) {
                // Reassign base to the original lister and clear release markers
                s.employeeId = s.listedBy;
                s.listedBy = null;
                s.status = 'Assigned';
                await s.save();
            }

            if (candidates.length > 0) {
                console.log(`[repair] Repaired ${candidates.length} recurring base shift(s)`);
            }
        } catch (e) {
            console.error('[repair] Failed to repair recurring base shifts:', e.message);
        }
    })();
    // Additional normalization: convert base recurring Emergency shifts (unassigned, no listedBy) to Available
    (async () => {
        try {
            const seededEmergencies = await Shift.find({
                date: null,
                status: 'Emergency',
                listedBy: null,
                employeeId: null
            });
            if (seededEmergencies.length > 0) {
                console.log(`[repair] Normalizing ${seededEmergencies.length} base recurring Emergency shift(s) to Available`);
                for (const s of seededEmergencies) {
                    s.status = 'Available';
                    await s.save();
                }
            }
        } catch (e) {
            console.error('[repair] Failed to normalize seeded emergency base shifts:', e.message);
        }
    })();
    // Schedule auto-fill of history records hourly for today's date
    try {
        cron.schedule('0 * * * *', async () => {
            try {
                const today = new Date();
                await autoFillHistoryForDate(today);
                console.log('[cron] Auto-filled history for today');
            } catch (e) {
                console.error('[cron] Auto-fill failed:', e.message);
            }
        });
        // Also run shortly after midnight for the previous day to catch any late entries
        cron.schedule('5 0 * * *', async () => {
            try {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                await autoFillHistoryForDate(yesterday);
                console.log('[cron] Auto-filled history for yesterday');
            } catch (e) {
                console.error('[cron] Auto-fill (yesterday) failed:', e.message);
            }
        });
    } catch (schedErr) {
        console.error('Failed to start scheduler:', schedErr.message);
    }
});

export default app;
