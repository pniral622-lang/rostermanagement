import express from 'express';
import Notification from '../models/Notification.js';
import Employee from '../models/Employee.js';

const router = express.Router();

// GET /api/notifications - Get all notifications with optional filtering
router.get('/', async (req, res) => {
    try {
        const { recipientId, urgency, type, read } = req.query;
        const filter = {};
        
        if (recipientId) filter.recipientId = parseInt(recipientId);
        if (urgency) filter.urgency = urgency;
        if (type) filter.type = type;
        if (read !== undefined) filter.read = read === 'true';

        const notifications = await Notification.find(filter)
            .populate('recipientId', 'name position')
            .sort({ createdAt: -1 });
        
        res.json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
});

// GET /api/notifications/:id - Get notification by ID
router.get('/:id', async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id)
            .populate('recipientId', 'name position');
        
        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }
        res.json(notification);
    } catch (error) {
        console.error('Error fetching notification:', error);
        res.status(500).json({ error: 'Failed to fetch notification' });
    }
});

// POST /api/notifications - Create new notification
router.post('/', async (req, res) => {
    try {
        const { 
            _id, 
            message, 
            urgency, 
            type, 
            recipientId, 
            subject, 
            sender, 
            detailedBody, 
            attachments 
        } = req.body;
        
        // Validation
        if (!_id || !message || !urgency || !type) {
            return res.status(400).json({ error: 'Required fields: _id, message, urgency, type' });
        }

        if (!['Routine', 'Critical'].includes(urgency)) {
            return res.status(400).json({ error: 'Invalid urgency level' });
        }

        if (!['email', 'sms'].includes(type)) {
            return res.status(400).json({ error: 'Invalid notification type' });
        }

        // Check if notification with this ID already exists
        const existingNotification = await Notification.findById(_id);
        if (existingNotification) {
            return res.status(400).json({ error: 'Notification with this ID already exists' });
        }

        // If recipientId is provided, verify employee exists
        if (recipientId) {
            const employee = await Employee.findById(recipientId);
            if (!employee) {
                return res.status(400).json({ error: 'Recipient employee not found' });
            }
        }

        const notification = new Notification({
            _id,
            message,
            urgency,
            type,
            recipientId: recipientId || null,
            subject,
            sender,
            detailedBody,
            attachments: attachments || []
        });

        await notification.save();
        const populatedNotification = await Notification.findById(notification._id)
            .populate('recipientId', 'name position');
        
        res.status(201).json(populatedNotification);
    } catch (error) {
        console.error('Error creating notification:', error);
        res.status(500).json({ error: 'Failed to create notification' });
    }
});

// PUT /api/notifications/:id - Update notification
router.put('/:id', async (req, res) => {
    try {
        const { 
            message, 
            urgency, 
            type, 
            read, 
            recipientId, 
            subject, 
            sender, 
            detailedBody, 
            attachments 
        } = req.body;
        
        // Validation
        if (urgency && !['Routine', 'Critical'].includes(urgency)) {
            return res.status(400).json({ error: 'Invalid urgency level' });
        }

        if (type && !['email', 'sms'].includes(type)) {
            return res.status(400).json({ error: 'Invalid notification type' });
        }

        // If recipientId is provided, verify employee exists
        if (recipientId) {
            const employee = await Employee.findById(recipientId);
            if (!employee) {
                return res.status(400).json({ error: 'Recipient employee not found' });
            }
        }

        const updateData = {};
        if (message) updateData.message = message;
        if (urgency) updateData.urgency = urgency;
        if (type) updateData.type = type;
        if (read !== undefined) updateData.read = read;
        if (recipientId !== undefined) updateData.recipientId = recipientId;
        if (subject) updateData.subject = subject;
        if (sender) updateData.sender = sender;
        if (detailedBody) updateData.detailedBody = detailedBody;
        if (attachments) updateData.attachments = attachments;

        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('recipientId', 'name position');

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.json(notification);
    } catch (error) {
        console.error('Error updating notification:', error);
        res.status(500).json({ error: 'Failed to update notification' });
    }
});

// DELETE /api/notifications/:id - Delete notification
router.delete('/:id', async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(req.params.id);
        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }
        res.json({ message: 'Notification deleted successfully' });
    } catch (error) {
        console.error('Error deleting notification:', error);
        res.status(500).json({ error: 'Failed to delete notification' });
    }
});

// PUT /api/notifications/:id/read - Mark notification as read
router.put('/:id/read', async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { read: true },
            { new: true, runValidators: true }
        ).populate('recipientId', 'name position');

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.json(notification);
    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
});

// POST /api/notifications/read-multiple - Mark multiple notifications as read
router.post('/read-multiple', async (req, res) => {
    try {
        const { notificationIds } = req.body;
        
        if (!Array.isArray(notificationIds)) {
            return res.status(400).json({ error: 'notificationIds must be an array' });
        }

        await Notification.updateMany(
            { _id: { $in: notificationIds } },
            { read: true }
        );

        res.json({ message: 'Notifications marked as read', count: notificationIds.length });
    } catch (error) {
        console.error('Error marking notifications as read:', error);
        res.status(500).json({ error: 'Failed to mark notifications as read' });
    }
});

// POST /api/notifications/test/email - Test email notification
router.post('/test/email', async (req, res) => {
    try {
        const { employeeId, message = 'This is a test email notification from the Roster Management System!' } = req.body;
        
        if (!employeeId) {
            return res.status(400).json({ error: 'Employee ID is required' });
        }

        const employee = await Employee.findById(employeeId);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        const emailService = (await import('../services/emailService.js')).default;
        const result = await emailService.sendEmail({
            to: employee.email || `${employee.name.toLowerCase().replace(' ', '.')}@company.com`,
            subject: 'Test Email - Roster Management System',
            text: message,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
                        <h1>📅 Roster Management System</h1>
                        <p>Test Email Notification</p>
                    </div>
                    <div style="padding: 20px; background: #f8f9fa;">
                        <h2>Hello ${employee.name}!</h2>
                        <p>${message}</p>
                        <hr style="margin: 20px 0; border: none; border-top: 1px solid #dee2e6;">
                        <p style="color: #6c757d; font-size: 14px;">
                            This is a test email to verify that the notification system is working correctly.
                            <br><br>
                            <strong>Employee Details:</strong><br>
                            Name: ${employee.name}<br>
                            Position: ${employee.position}<br>
                            Notification Preference: ${employee.notificationPreference}
                        </p>
                    </div>
                </div>
            `
        });

        res.json({
            success: result.success,
            message: result.success ? 'Test email sent successfully' : 'Failed to send test email',
            details: result,
            employee: {
                name: employee.name,
                email: employee.email || `${employee.name.toLowerCase().replace(' ', '.')}@company.com`,
                preference: employee.notificationPreference
            }
        });
    } catch (error) {
        console.error('Error sending test email:', error);
        res.status(500).json({ error: 'Failed to send test email' });
    }
});

// POST /api/notifications/test/sms - Test SMS notification
router.post('/test/sms', async (req, res) => {
    try {
        const { employeeId, message = 'This is a test SMS from the Roster Management System!' } = req.body;
        
        if (!employeeId) {
            return res.status(400).json({ error: 'Employee ID is required' });
        }

        const employee = await Employee.findById(employeeId);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }

        const smsService = (await import('../services/smsService.js')).default;
        const result = await smsService.sendSMS({
            to: employee.phone || `+1555${employee._id.toString().padStart(7, '0')}`,
            message: message.substring(0, 160) // SMS character limit
        });

        res.json({
            success: result.success,
            message: result.success ? 'Test SMS sent successfully' : 'Failed to send test SMS',
            details: result,
            employee: {
                name: employee.name,
                phone: employee.phone || `+1555${employee._id.toString().padStart(7, '0')}`,
                preference: employee.notificationPreference
            }
        });
    } catch (error) {
        console.error('Error sending test SMS:', error);
        res.status(500).json({ error: 'Failed to send test SMS' });
    }
});

export default router;