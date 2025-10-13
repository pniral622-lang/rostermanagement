import express from 'express';
import Shift from '../models/Shift.js';
import Employee from '../models/Employee.js';
import notificationService from '../services/notificationService.js';
import History from '../models/History.js';

const router = express.Router();

// GET /api/shifts - Get all shifts with optional filtering
router.get('/', async (req, res) => {
    try {
        const { employeeId, day, status } = req.query;
        const filter = {};
        
        if (employeeId) filter.employeeId = parseInt(employeeId);
        if (day) filter.day = day;
        if (status) filter.status = status;

        const shifts = await Shift.find(filter)
            .populate('employeeId', 'id name position')
            .populate('listedBy', 'id name position');
        res.json(shifts);
    } catch (error) {
        console.error('Error fetching shifts:', error);
        res.status(500).json({ error: 'Failed to fetch shifts' });
    }
});

// GET /api/shifts/:id - Get shift by ID
router.get('/:id', async (req, res) => {
    try {
        const shift = await Shift.findById(req.params.id)
            .populate('employeeId', 'id name position')
            .populate('listedBy', 'id name position');
        if (!shift) {
            return res.status(404).json({ error: 'Shift not found' });
        }
        res.json(shift);
    } catch (error) {
        console.error('Error fetching shift:', error);
        res.status(500).json({ error: 'Failed to fetch shift' });
    }
});

// POST /api/shifts - Create new shift
router.post('/', async (req, res) => {
    try {
        const { _id, employeeId, day, startTime, endTime, status } = req.body;
        
        // Validation
        if (!_id || !day || !startTime || !endTime || !status) {
            return res.status(400).json({ error: 'Required fields: _id, day, startTime, endTime, status' });
        }

        if (!['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].includes(day)) {
            return res.status(400).json({ error: 'Invalid day of week' });
        }

        if (!['Assigned', 'Available', 'Emergency'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        // Check if shift with this ID already exists
        const existingShift = await Shift.findById(_id);
        if (existingShift) {
            return res.status(400).json({ error: 'Shift with this ID already exists' });
        }

        // If employeeId is provided, verify employee exists
        if (employeeId) {
            const employee = await Employee.findById(employeeId);
            if (!employee) {
                return res.status(400).json({ error: 'Employee not found' });
            }
        }

        const shift = new Shift({
            _id,
            employeeId: employeeId || null,
            day,
            startTime,
            endTime,
            status
        });

        await shift.save();
        const populatedShift = await Shift.findById(shift._id).populate('employeeId', 'id name position');
        
        // Send notifications for emergency shifts or when assigning to specific employee
        if (status === 'Emergency') {
            try {
                console.log(`🚨 Emergency shift created, sending notifications to all employees...`);
                const employees = await Employee.find(); // Get all employees for emergency notifications
                const notificationData = {
                    message: `URGENT: Emergency shift coverage needed for ${day} from ${startTime} to ${endTime}. Please respond immediately!`,
                    subject: 'URGENT: Emergency Shift Coverage Needed',
                    urgency: 'Critical',
                    sender: 'Roster Management System',
                    detailedBody: `An emergency shift has been posted and requires immediate attention.\n\nShift Details:\n- Day: ${day}\n- Time: ${startTime} - ${endTime}\n\nPlease log into the Roster Management System immediately to claim this shift if available.\n\nThank you for your quick response.`
                };
                
                const bulkResult = await notificationService.sendBulkNotification(notificationData);
                if (bulkResult.success) {
                    console.log(`✅ Emergency notifications sent to ${bulkResult.totalSent} employees`);
                } else {
                    console.log(`⚠️ Emergency notification failed: ${bulkResult.error}`);
                }
            } catch (notificationError) {
                console.error('Error sending emergency notifications:', notificationError.message);
            }
        } else if (employeeId) {
            try {
                console.log(`📧 Shift assigned during creation, sending notification...`);
                const notificationResult = await notificationService.sendShiftNotification(populatedShift, 'assigned', employeeId);
                if (notificationResult.success) {
                    console.log(`✅ Assignment notification sent successfully`);
                } else {
                    console.log(`⚠️ Assignment notification failed: ${notificationResult.error}`);
                }
            } catch (notificationError) {
                console.error('Error sending assignment notification:', notificationError.message);
            }
        }
        
        res.status(201).json(populatedShift);
    } catch (error) {
        console.error('Error creating shift:', error);
        res.status(500).json({ error: 'Failed to create shift' });
    }
});

// PUT /api/shifts/:id - Update shift
router.put('/:id', async (req, res) => {
    try {
        const { employeeId, day, startTime, endTime, status } = req.body;
        
        // Get the current shift to track changes
        const currentShift = await Shift.findById(req.params.id).populate('employeeId', 'id name position');
        if (!currentShift) {
            return res.status(404).json({ error: 'Shift not found' });
        }
        
        // Validation
        if (day && !['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].includes(day)) {
            return res.status(400).json({ error: 'Invalid day of week' });
        }

        if (status && !['Assigned', 'Available', 'Emergency'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        // If employeeId is provided, verify employee exists
        if (employeeId) {
            const employee = await Employee.findById(employeeId);
            if (!employee) {
                return res.status(400).json({ error: 'Employee not found' });
            }
        }

        const updateData = {};
        if (employeeId !== undefined) updateData.employeeId = employeeId;
        if (day) updateData.day = day;
        if (startTime) updateData.startTime = startTime;
        if (endTime) updateData.endTime = endTime;
        if (status) {
            // Prevent setting a recurring base shift to Available/Emergency directly; must use release endpoint
            if (!currentShift.date && (status === 'Available' || status === 'Emergency')) {
                return res.status(400).json({ error: 'Cannot set a recurring shift to Available/Emergency directly. Use POST /api/shifts/:id/release with a date.' });
            }
            updateData.status = status;
        }

        const shift = await Shift.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('employeeId', 'id name position');

        if (!shift) {
            return res.status(404).json({ error: 'Shift not found' });
        }

        // Handle notification for employee assignment changes
        const previousEmployeeId = currentShift.employeeId ? currentShift.employeeId._id : null;
        const newEmployeeId = shift.employeeId ? shift.employeeId._id : null;
        
        // If employee assignment changed, send appropriate notifications
        if (employeeId !== undefined && previousEmployeeId?.toString() !== newEmployeeId?.toString()) {
            // Send release notification to previous employee
            if (previousEmployeeId && currentShift.employeeId) {
                try {
                    console.log(`📧 Sending release notification to ${currentShift.employeeId.name}...`);
                    const releaseResult = await notificationService.sendShiftNotification(shift, 'released', previousEmployeeId);
                    if (releaseResult.success) {
                        console.log(`✅ Release notification sent to ${currentShift.employeeId.name}`);
                    } else {
                        console.log(`⚠️ Release notification failed: ${releaseResult.error}`);
                    }
                } catch (notificationError) {
                    console.error('Error sending release notification:', notificationError.message);
                }
            }
            
            // Send assignment notification to new employee
            if (newEmployeeId && shift.employeeId) {
                try {
                    console.log(`📧 Sending assignment notification to ${shift.employeeId.name}...`);
                    const assignResult = await notificationService.sendShiftNotification(shift, 'assigned', newEmployeeId);
                    if (assignResult.success) {
                        console.log(`✅ Assignment notification sent to ${shift.employeeId.name}`);
                    } else {
                        console.log(`⚠️ Assignment notification failed: ${assignResult.error}`);
                    }
                } catch (notificationError) {
                    console.error('Error sending assignment notification:', notificationError.message);
                }
            }
        }

        res.json(shift);
    } catch (error) {
        console.error('Error updating shift:', error);
        res.status(500).json({ error: 'Failed to update shift' });
    }
});

// DELETE /api/shifts/:id - Delete shift
router.delete('/:id', async (req, res) => {
    try {
        const shift = await Shift.findByIdAndDelete(req.params.id);
        if (!shift) {
            return res.status(404).json({ error: 'Shift not found' });
        }
        res.json({ message: 'Shift deleted successfully' });
    } catch (error) {
        console.error('Error deleting shift:', error);
        res.status(500).json({ error: 'Failed to delete shift' });
    }
});

// POST /api/shifts/:id/assign - Assign shift to employee
router.post('/:id/assign', async (req, res) => {
    try {
        const { employeeId } = req.body;
        
        if (!employeeId) {
            return res.status(400).json({ error: 'Employee ID is required' });
        }

        // Get current shift state to track who previously owned it and who listed it
        const currentShift = await Shift.findById(req.params.id)
            .populate('employeeId', 'id name position notificationPreference')
            .populate('listedBy', 'id name position notificationPreference');
        if (!currentShift) {
            return res.status(404).json({ error: 'Shift not found' });
        }

        // Verify new employee exists
        const newEmployee = await Employee.findById(employeeId);
        if (!newEmployee) {
            return res.status(400).json({ error: 'Employee not found' });
        }

        // Store previous employee info for notifications
        const previousEmployee = currentShift.employeeId;
        const previousEmployeeId = previousEmployee ? previousEmployee._id : null;
        
        // Update the shift assignment
        const shift = await Shift.findByIdAndUpdate(
            req.params.id,
            { 
                employeeId, 
                status: 'Assigned',
                listedBy: null // Clear the listedBy field when the shift is claimed
            },
            { new: true, runValidators: true }
        ).populate('employeeId', 'id name position notificationPreference')
         .populate('listedBy', 'id name position');

        if (!shift) {
            return res.status(404).json({ error: 'Shift not found' });
        }

        // If this shift was listed by someone else, mark them Absent for the shift date
        try {
            const listerId = currentShift.listedBy ? (currentShift.listedBy._id || currentShift.listedBy) : null;
            if (listerId && listerId.toString() !== employeeId.toString()) {
                // Determine the date window
                const targetDate = currentShift.date ? new Date(currentShift.date) : new Date();
                const dayStart = new Date(targetDate); dayStart.setHours(0,0,0,0);
                const dayEnd = new Date(dayStart); dayEnd.setDate(dayEnd.getDate() + 1);

                // Check if already recorded
                const existing = await History.findOne({
                    employeeId: parseInt(listerId),
                    shiftId: currentShift._id,
                    date: { $gte: dayStart, $lt: dayEnd }
                });

                if (!existing) {
                    // Create zero-hour Absent record
                    const [sh, sm] = (currentShift.startTime || '00:00').split(':').map(Number);
                    const start = new Date(dayStart); start.setHours(sh||0, sm||0, 0, 0);
                    const absent = new History({
                        _id: Date.now() + Math.floor(Math.random()*1000),
                        employeeId: parseInt(listerId),
                        shiftId: currentShift._id,
                        date: dayStart,
                        checkInTime: start,
                        checkOutTime: start,
                        status: 'Absent',
                        notes: 'Auto-marked absent (shift transferred to another employee)'
                    });
                    await absent.save();
                }
            }
        } catch (absErr) {
            console.error('Failed to auto-mark absent on claim:', absErr.message);
        }

        // Comprehensive notification handling
        const notificationPromises = [];
        
        // 1. Send notification to the NEW EMPLOYEE (person claiming the shift)
        try {
            console.log(`📧 Sending assignment notification to ${newEmployee.name}...`);
            const assignmentPromise = notificationService.sendShiftNotification(
                shift, 
                'assigned', 
                employeeId
            ).then(result => {
                if (result.success) {
                    console.log(`✅ Assignment notification sent successfully to ${newEmployee.name}`);
                } else {
                    console.log(`⚠️ Assignment notification failed for ${newEmployee.name}: ${result.error}`);
                }
                return { type: 'assignment', success: result.success, error: result.error };
            }).catch(error => {
                console.error(`Error sending assignment notification to ${newEmployee.name}:`, error.message);
                return { type: 'assignment', success: false, error: error.message };
            });
            
            notificationPromises.push(assignmentPromise);
        } catch (error) {
            console.error('Error preparing assignment notification:', error.message);
        }

        // 2. Send notification to whoever listed this shift (could be from the marketplace)
        const listerEmployeeId = currentShift.listedBy ? currentShift.listedBy._id || currentShift.listedBy : null;
        const listerEmployee = currentShift.listedBy && typeof currentShift.listedBy === 'object' ? currentShift.listedBy : null;
        
        if (listerEmployee && listerEmployeeId && listerEmployeeId.toString() !== employeeId.toString()) {
            // This was a marketplace shift that was claimed
            try {
                console.log(`📧 Sending claim notification to shift lister ${listerEmployee.name}...`);
                
                // Use the dedicated shift notification method with 'claimed' type
                const claimPromise = notificationService.sendShiftNotification(
                    shift,
                    'claimed',
                    listerEmployeeId
                ).then(result => {
                    if (result.success) {
                        console.log(`✅ Claim notification sent successfully to ${listerEmployee.name}`);
                    } else {
                        console.log(`⚠️ Claim notification failed for ${listerEmployee.name}: ${result.error}`);
                    }
                    return { type: 'claim', success: result.success, error: result.error };
                }).catch(error => {
                    console.error(`Error sending claim notification to ${listerEmployee.name}:`, error.message);
                    return { type: 'claim', success: false, error: error.message };
                });
                
                notificationPromises.push(claimPromise);
            } catch (error) {
                console.error('Error preparing claim notification:', error.message);
            }
        }

        // 3. Wait for all notifications to complete (but don't fail the request if notifications fail)
        if (notificationPromises.length > 0) {
            try {
                const notificationResults = await Promise.allSettled(notificationPromises);
                const successCount = notificationResults.filter(result => 
                    result.status === 'fulfilled' && result.value.success
                ).length;
                const totalNotifications = notificationResults.length;
                
                console.log(`📊 Notification Summary: ${successCount}/${totalNotifications} notifications sent successfully`);
                
                // Log any failures for debugging
                notificationResults.forEach((result, index) => {
                    if (result.status === 'rejected' || (result.status === 'fulfilled' && !result.value.success)) {
                        const error = result.status === 'rejected' ? result.reason : result.value.error;
                        console.log(`⚠️ Notification ${index + 1} failed: ${error}`);
                    }
                });
            } catch (error) {
                console.error('Error waiting for notifications:', error.message);
            }
        }

        // Return success response regardless of notification status
        res.json({
            ...shift.toObject(),
            notificationStatus: {
                notificationsSent: notificationPromises.length,
                message: notificationPromises.length > 0 ? 'Notifications processed' : 'No notifications required'
            }
        });
    } catch (error) {
        console.error('Error assigning shift:', error);
        res.status(500).json({ error: 'Failed to assign shift' });
    }
});

// POST /api/shifts/:id/release - Release shift from employee
router.post('/:id/release', async (req, res) => {
    try {
        // Get the current shift to know who was assigned
        const currentShift = await Shift.findById(req.params.id).populate('employeeId', 'id name position');
        if (!currentShift) {
            return res.status(404).json({ error: 'Shift not found' });
        }

        const previousEmployeeId = currentShift.employeeId ? currentShift.employeeId._id : null;
        const previousEmployee = currentShift.employeeId;
        const requestedDate = (req.body && req.body.date) ? new Date(req.body.date) : null;
        
        // Business Rule: Maximum 3 shifts can be listed for trading per employee
        if (previousEmployeeId) {
            const listedShiftsCount = await Shift.countDocuments({
                employeeId: null,
                status: 'Available',
                _id: { $ne: req.params.id } // Exclude current shift
            });
            
            if (listedShiftsCount >= 3) {
                return res.status(400).json({ 
                    error: 'Maximum limit reached: Cannot list more than 3 shifts for trading at once',
                    listedShifts: listedShiftsCount
                });
            }
        }

        // Determine status based on 24-hour rule before shift start
        // Default to Available unless within 24 hours of start time
        let shiftStatus = 'Available';

        // Helper to parse HH:MM to a Date on a given base date
        const buildShiftStartDate = (baseDate, timeStr) => {
            const [hh, mm] = (timeStr || '00:00').split(':').map(Number);
            const d = new Date(baseDate);
            d.setHours(hh || 0, mm || 0, 0, 0);
            return d;
        };

        // Helper to get next occurrence of day-of-week from a base date (including base date if matches)
        const nextOccurrence = (base, targetDayName) => {
            const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
            const targetIdx = days.indexOf(targetDayName);
            if (targetIdx < 0) return null;
            const d = new Date(base);
            d.setHours(0,0,0,0);
            const diff = (targetIdx - d.getDay() + 7) % 7;
            d.setDate(d.getDate() + diff);
            return d;
        };

        const now = new Date();
        let targetDate = null;

        if (currentShift.date) {
            // Dated shift: operate on that specific occurrence
            targetDate = new Date(currentShift.date);
        } else {
            // Recurring shift: support date-specific release
            targetDate = requestedDate ? new Date(requestedDate) : nextOccurrence(now, currentShift.day);
        }

        if (!targetDate || isNaN(targetDate.getTime())) {
            return res.status(400).json({ error: 'Unable to determine target date for release' });
        }

        const startDateTime = buildShiftStartDate(targetDate, currentShift.startTime);
        const diffMs = startDateTime.getTime() - now.getTime();
        const emergencyWindowMs = 24 * 60 * 60 * 1000;

        if (diffMs <= 0) {
            return res.status(400).json({ error: 'Cannot release a shift that has already started. Please contact admin/supervisor.' });
        }

        if (diffMs <= emergencyWindowMs) {
            shiftStatus = 'Emergency';
        }

        if (currentShift.date) {
            // Simple case: update the dated shift directly
            const shift = await Shift.findByIdAndUpdate(
                req.params.id,
                { 
                    employeeId: null, 
                    status: shiftStatus,
                    listedBy: previousEmployeeId // Store who listed this shift
                },
                { new: true, runValidators: true }
            ).populate('listedBy', 'name position');

            if (!shift) {
                return res.status(404).json({ error: 'Shift not found' });
            }

            // Send notification to the employee who was released from the shift
            if (previousEmployeeId && previousEmployee) {
                try {
                    console.log(`📧 Sending release notification to employee ${previousEmployee.name}...`);
                    const notificationResult = await notificationService.sendShiftNotification(shift, 'released', previousEmployeeId);
                    if (notificationResult.success) {
                        console.log(`✅ Release notification sent successfully to ${previousEmployee.name}`);
                    } else {
                        console.log(`⚠️ Release notification failed: ${notificationResult.error}`);
                    }
                } catch (notificationError) {
                    console.error('Error sending release notification:', notificationError.message);
                    // Don't fail the shift release if notification fails
                }
            }

            // Broadcast emergency to all employees in their preferred channels
            if (shiftStatus === 'Emergency') {
                try {
                    const message = `URGENT: Emergency shift coverage needed for ${shift.day} (${shift.startTime} - ${shift.endTime}). Please respond immediately.`;
                    const bulk = await notificationService.sendBulkNotification({
                        message,
                        subject: `URGENT: Emergency Shift - ${shift.day} (${shift.startTime}-${shift.endTime})`,
                        urgency: 'Critical',
                        sender: 'Roster Management System'
                    });
                    if (bulk.success) {
                        console.log(`✅ Emergency broadcast sent to ${bulk.totalEmployees} employees`);
                    } else {
                        console.warn(`⚠️ Emergency broadcast failed: ${bulk.error}`);
                    }
                } catch (e) {
                    console.error('Error broadcasting emergency notification:', e.message);
                }
            }

            return res.json(shift);
        } else {
            // Recurring shift: create a dated override for the target date without altering the base recurrence
            const newId = Date.now() + Math.floor(Math.random()*1000);
            const newShift = new Shift({
                _id: newId,
                employeeId: null,
                listedBy: previousEmployeeId,
                day: currentShift.day,
                date: targetDate,
                startTime: currentShift.startTime,
                endTime: currentShift.endTime,
                status: shiftStatus
            });
            await newShift.save();
            const populatedNew = await Shift.findById(newId).populate('listedBy', 'name position');

            // Send release notification
            if (previousEmployeeId && previousEmployee) {
                try {
                    console.log(`📧 Sending release notification to employee ${previousEmployee.name}...`);
                    const notificationResult = await notificationService.sendShiftNotification(populatedNew, 'released', previousEmployeeId);
                    if (notificationResult.success) {
                        console.log(`✅ Release notification sent successfully to ${previousEmployee.name}`);
                    } else {
                        console.log(`⚠️ Release notification failed: ${notificationResult.error}`);
                    }
                } catch (notificationError) {
                    console.error('Error sending release notification:', notificationError.message);
                }
            }

            // Broadcast emergency to all employees in their preferred channels
            if (shiftStatus === 'Emergency') {
                try {
                    const message = `URGENT: Emergency shift coverage needed for ${populatedNew.day} (${populatedNew.startTime} - ${populatedNew.endTime}). Please respond immediately.`;
                    const bulk = await notificationService.sendBulkNotification({
                        message,
                        subject: `URGENT: Emergency Shift - ${populatedNew.day} (${populatedNew.startTime}-${populatedNew.endTime})`,
                        urgency: 'Critical',
                        sender: 'Roster Management System'
                    });
                    if (bulk.success) {
                        console.log(`✅ Emergency broadcast sent to ${bulk.totalEmployees} employees`);
                    } else {
                        console.warn(`⚠️ Emergency broadcast failed: ${bulk.error}`);
                    }
                } catch (e) {
                    console.error('Error broadcasting emergency notification:', e.message);
                }
            }

            return res.status(201).json({ created: true, shift: populatedNew });
        }
    } catch (error) {
        console.error('Error releasing shift:', error);
        res.status(500).json({ error: 'Failed to release shift' });
    }
});

// POST /api/shifts/:id/repair-recurring-release
// One-time repair helper for previously incorrect releases that modified a recurring base shift.
// Body: { date: 'YYYY-MM-DD' }
router.post('/:id/repair-recurring-release', async (req, res) => {
    try {
        const { date } = req.body || {};
        if (!date) return res.status(400).json({ error: 'date is required (YYYY-MM-DD)' });
        const targetDate = new Date(date);
        if (isNaN(targetDate.getTime())) return res.status(400).json({ error: 'Invalid date format' });

        const shift = await Shift.findById(req.params.id);
        if (!shift) return res.status(404).json({ error: 'Shift not found' });
        if (shift.date) return res.status(400).json({ error: 'Not a recurring shift' });

        // Only repair if this looks like an incorrectly modified base: employeeId is null, listedBy set, status Available/Emergency
        if (shift.employeeId !== null || !shift.listedBy || !['Available', 'Emergency'].includes(shift.status)) {
            return res.status(400).json({ error: 'Shift state not eligible for repair (base not in released state)' });
        }

        const listerId = shift.listedBy;

        // Create a dated override for the provided date preserving current status and listedBy
        const newId = Date.now() + Math.floor(Math.random()*1000);
        const dated = new Shift({
            _id: newId,
            employeeId: null,
            listedBy: listerId,
            day: shift.day,
            date: targetDate,
            startTime: shift.startTime,
            endTime: shift.endTime,
            status: shift.status
        });
        await dated.save();

        // Revert base recurring to assigned to the original lister
        shift.employeeId = listerId;
        shift.listedBy = null;
        shift.status = 'Assigned';
        await shift.save();

        const populatedDated = await Shift.findById(newId).populate('listedBy', 'name position');
        res.json({ repaired: true, datedShift: populatedDated, baseShift: shift });
    } catch (error) {
        console.error('Error repairing recurring release:', error);
        res.status(500).json({ error: 'Failed to repair recurring release' });
    }
});

export default router;
