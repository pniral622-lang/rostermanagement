import express from 'express';
import History from '../models/History.js';
import Employee from '../models/Employee.js';
import Shift from '../models/Shift.js';

const router = express.Router();

// Utility to auto-fill history for a given date and optional employee
export async function autoFillHistoryForDate(targetDate, employeeId) {
    const dayStart = new Date(targetDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const isToday = (() => {
        const t = new Date();
        t.setHours(0, 0, 0, 0);
        return t.getTime() === dayStart.getTime();
    })();

    const dayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][dayStart.getDay()];

    const parseTime = (timeStr) => {
        const [hh, mm] = (timeStr || '00:00').split(':').map(Number);
        return { hh: hh || 0, mm: mm || 0 };
    };

    const buildDateTime = (base, hh, mm) => {
        const d = new Date(base);
        d.setHours(hh, mm, 0, 0);
        return d;
    };

    const createdRecords = [];

    // 1) Auto-complete assigned shifts as completed
    const assignedQuery = { status: 'Assigned' };
    if (employeeId) assignedQuery.employeeId = parseInt(employeeId);
    const candidateAssigned = await Shift.find(assignedQuery);
    const assignedForDay = candidateAssigned.filter(s => {
        if (s.date) {
            const sd = new Date(s.date);
            return sd >= dayStart && sd < dayEnd;
        }
        return s.day === dayName;
    });

    for (const s of assignedForDay) {
        const eid = s.employeeId;
        if (!eid) continue;
        const employeeIdNum = parseInt(eid);
        if (employeeId && employeeIdNum !== parseInt(employeeId)) continue;

        const existing = await History.findOne({
            employeeId: employeeIdNum,
            shiftId: s._id,
            date: { $gte: dayStart, $lt: dayEnd }
        });
        if (existing) continue;

        const { hh: sh, mm: sm } = parseTime(s.startTime);
        const { hh: eh, mm: em } = parseTime(s.endTime);
        const start = buildDateTime(dayStart, sh, sm);
        let end = buildDateTime(dayStart, eh, em);
        if (end <= start) end.setDate(end.getDate() + 1); // overnight

        if (isToday) {
            const now = new Date();
            if (now < end) {
                continue; // Only after shift ends
            }
        }

        const record = new History({
            _id: Date.now() + Math.floor(Math.random()*1000),
            employeeId: employeeIdNum,
            shiftId: s._id,
            date: dayStart,
            checkInTime: start,
            checkOutTime: end,
            status: 'On Time',
            notes: 'Auto-completed by system'
        });
        await record.save();
        createdRecords.push(record);
    }

    // 2) Mark absent for listed (Available/Emergency) shifts not claimed by end-of-day
    const listedQuery = { status: { $in: ['Available', 'Emergency'] } };
    const candidateListed = await Shift.find(listedQuery);
    const listedForDay = candidateListed.filter(s => {
        if (s.date) {
            const sd = new Date(s.date);
            return sd >= dayStart && sd < dayEnd;
        }
        return s.day === dayName;
    });

    for (const s of listedForDay) {
        const lister = s.listedBy;
        if (!lister) continue;
        const listerId = parseInt(lister);
        if (employeeId && listerId !== parseInt(employeeId)) continue;

        const existing = await History.findOne({
            employeeId: listerId,
            shiftId: s._id,
            date: { $gte: dayStart, $lt: dayEnd }
        });
        if (existing) continue;

        // For today, only after shift end
        const { hh: sh, mm: sm } = parseTime(s.startTime);
        const { hh: eh, mm: em } = parseTime(s.endTime);
        const start = buildDateTime(dayStart, sh, sm);
        let end = buildDateTime(dayStart, eh, em);
        if (end <= start) end.setDate(end.getDate() + 1);
        if (isToday) {
            const now = new Date();
            if (now < end) continue;
        }

        const record = new History({
            _id: Date.now() + Math.floor(Math.random()*1000),
            employeeId: listerId,
            shiftId: s._id,
            date: dayStart,
            checkInTime: start,
            checkOutTime: start, // zero hours
            status: 'Absent',
            notes: 'Auto-marked absent (shift listed on marketplace)'
        });
        await record.save();
        createdRecords.push(record);
    }

    return createdRecords;
}

// Get all history records with optional filtering
router.get('/', async (req, res) => {
    try {
        const { employeeId, date, startDate, endDate, status, detail } = req.query;
        let query = {};

        if (employeeId) query.employeeId = parseInt(employeeId);
        if (status) query.status = status;
        
        if (date) {
            const targetDate = new Date(date);
            const nextDay = new Date(targetDate);
            nextDay.setDate(nextDay.getDate() + 1);
            
            query.date = {
                $gte: targetDate,
                $lt: nextDay
            };
        } else if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) {
                const end = new Date(endDate);
                end.setDate(end.getDate() + 1);
                query.date.$lt = end;
            }
        }

        // Default: return lean records without population to keep IDs numeric
        // Optional: if detail=true, populate related references for richer UI needs
        const shouldPopulate = String(detail).toLowerCase() === 'true' || detail === '1';

        let queryBuilder = History.find(query).sort({ date: -1, checkInTime: -1 });
        if (shouldPopulate) {
            queryBuilder = queryBuilder
                .populate('employeeId', 'name position')
                .populate('shiftId', 'day startTime endTime')
                .populate('verifiedBy', 'name');
        }

        const history = await queryBuilder;
        res.json(history);
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Failed to fetch history records' });
    }
});

// Get history record by ID
router.get('/:id', async (req, res) => {
    try {
        const history = await History.findById(parseInt(req.params.id))
            .populate('employeeId', 'name position')
            .populate('shiftId', 'day startTime endTime')
            .populate('verifiedBy', 'name');

        if (!history) {
            return res.status(404).json({ error: 'History record not found' });
        }

        res.json(history);
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Failed to fetch history record' });
    }
});

// Create new history record (check-in)
router.post('/', async (req, res) => {
    try {
        const { employeeId, shiftId, checkInTime, notes, date } = req.body;
        
        console.log('History creation request:', { employeeId, shiftId, checkInTime, notes, date });
        
        // Validate required fields
        if (!employeeId || !shiftId) {
            return res.status(400).json({ error: 'Employee ID and Shift ID are required' });
        }
        
        // Parse and validate IDs
        const parsedEmployeeId = parseInt(employeeId);
        const parsedShiftId = parseInt(shiftId);
        
        if (isNaN(parsedEmployeeId) || isNaN(parsedShiftId)) {
            return res.status(400).json({ error: 'Invalid Employee ID or Shift ID format' });
        }
        
        // Use provided date or default to current date
        const historyDate = date ? new Date(date) : new Date();
        
        // Validate date
        if (isNaN(historyDate.getTime())) {
            return res.status(400).json({ error: 'Invalid date format provided' });
        }
        
        console.log('Parsed IDs and history date:', { parsedEmployeeId, parsedShiftId, historyDate });
        
        // Check if employee already checked in for this shift on the specified date
        const dateStart = new Date(historyDate);
        dateStart.setHours(0, 0, 0, 0);
        
        const dateEnd = new Date(dateStart);
        dateEnd.setDate(dateEnd.getDate() + 1);
        
        const existingRecord = await History.findOne({
            employeeId: parsedEmployeeId,
            shiftId: parsedShiftId,
            date: {
                $gte: dateStart,
                $lt: dateEnd
            }
        });

        if (existingRecord) {
            return res.status(400).json({ error: 'Employee already checked in for this shift on this date' });
        }

        const history = new History({
            _id: Date.now(),
            employeeId: parsedEmployeeId,
            shiftId: parsedShiftId,
            checkInTime: checkInTime ? new Date(checkInTime) : new Date(),
            date: historyDate,
            notes: notes || '',
            status: 'Present'
        });

        await history.save();
        
        console.log('History record created:', history);
        
        // Populate the saved record
        const populatedHistory = await History.findById(history._id)
            .populate('employeeId', 'name position')
            .populate('shiftId', 'day startTime endTime');

        res.status(201).json(populatedHistory);
    } catch (error) {
        console.error('Error creating history:', error);
        res.status(500).json({ error: 'Failed to create history record: ' + error.message });
    }
});

// Update history record (check-out or modify)
router.put('/:id', async (req, res) => {
    try {
        const { checkOutTime, status, notes, verifiedBy } = req.body;
        
        const history = await History.findById(parseInt(req.params.id));
        if (!history) {
            return res.status(404).json({ error: 'History record not found' });
        }

        if (checkOutTime) history.checkOutTime = new Date(checkOutTime);
        if (status) history.status = status;
        if (notes !== undefined) history.notes = notes;
        if (verifiedBy) history.verifiedBy = parseInt(verifiedBy);

        await history.save();
        
        const populatedHistory = await History.findById(history._id)
            .populate('employeeId', 'name position')
            .populate('shiftId', 'day startTime endTime')
            .populate('verifiedBy', 'name');

        res.json(populatedHistory);
    } catch (error) {
        console.error('Error updating history:', error);
        res.status(500).json({ error: 'Failed to update history record' });
    }
});

// Delete history record
router.delete('/:id', async (req, res) => {
    try {
        const history = await History.findById(parseInt(req.params.id));
        if (!history) {
            return res.status(404).json({ error: 'History record not found' });
        }

        await History.deleteOne({ _id: parseInt(req.params.id) });
        res.json({ message: 'History record deleted successfully' });
    } catch (error) {
        console.error('Error deleting history:', error);
        res.status(500).json({ error: 'Failed to delete history record' });
    }
});

// Get history summary for employee
router.get('/employee/:employeeId/summary', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const employeeId = parseInt(req.params.employeeId);
        
        let dateFilter = {};
        if (startDate || endDate) {
            dateFilter.date = {};
            if (startDate) dateFilter.date.$gte = new Date(startDate);
            if (endDate) {
                const end = new Date(endDate);
                end.setDate(end.getDate() + 1);
                dateFilter.date.$lt = end;
            }
        }

        const history = await History.find({
            employeeId,
            ...dateFilter
        }).populate('shiftId', 'day startTime endTime');

        const summary = {
            totalRecords: history.length,
            present: history.filter(a => a.status === 'Present').length,
            late: history.filter(a => a.status === 'Late').length,
            absent: history.filter(a => a.status === 'Absent').length,
            earlyDeparture: history.filter(a => a.status === 'Early Departure').length,
            onTime: history.filter(a => a.status === 'On Time').length,
            totalHours: history.reduce((sum, a) => sum + (a.hoursWorked || 0), 0),
            records: history
        };

        res.json(summary);
    } catch (error) {
        console.error('Error fetching history summary:', error);
        res.status(500).json({ error: 'Failed to fetch history summary' });
    }
});

// Auto-fill history records for a given date based on assigned/listed shifts
router.post('/auto-fill', async (req, res) => {
    try {
        const { date, employeeId } = req.body || {};
        if (!date) {
            return res.status(400).json({ error: 'date is required (YYYY-MM-DD)' });
        }
        const target = new Date(date);
        if (isNaN(target.getTime())) {
            return res.status(400).json({ error: 'Invalid date format' });
        }
        const created = await autoFillHistoryForDate(target, employeeId);
        const populated = await History.find({ _id: { $in: created.map(r => r._id) } })
            .populate('employeeId', 'name position').populate('shiftId', 'day startTime endTime');
        res.json({ created: populated.length, records: populated });
    } catch (error) {
        console.error('Error auto-filling history:', error);
        res.status(500).json({ error: 'Failed to auto-fill history' });
    }
});

export default router;
