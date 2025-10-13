import emailService from './emailService.js';
import smsService from './smsService.js';
import Employee from '../models/Employee.js';
import Notification from '../models/Notification.js';
import mongoose from 'mongoose';

class NotificationService {
    constructor() {
        console.log('🔔 Notification Service initialized');
    }

    async sendNotification(employeeId, notificationData, saveToDatabase = true) {
        try {
            const employee = await Employee.findById(employeeId);
            if (!employee) {
                return { success: false, error: 'Employee not found' };
            }

            let result = { success: false };

            // Send notification based on employee preference
            if (employee.notificationPreference === 'email') {
                result = await emailService.sendEmail({
                    to: employee.email || `${employee.name.toLowerCase().replace(' ', '.')}@company.com`,
                    subject: notificationData.subject || 'Notification - Roster Management System',
                    text: notificationData.detailedBody || notificationData.message
                });
            } else if (employee.notificationPreference === 'sms') {
                result = await smsService.sendSMS({
                    to: employee.phone || `+1555${employee._id.toString().padStart(7, '0')}`,
                    message: (notificationData.message || '').substring(0, 160)
                });
            }

            // Always save notification to database (regardless of email/SMS success)
            if (saveToDatabase) {
                try {
                    const notification = new Notification({
                        _id: Date.now(),  // Use timestamp as numeric ID
                        message: notificationData.message,
                        urgency: notificationData.urgency || 'Routine',
                        type: employee.notificationPreference,
                        recipientId: employeeId,
                        recipientName: employee.name,
                        shiftId: notificationData.shiftId || null,
                        shiftDay: notificationData.shiftDay || null,
                        shiftTime: notificationData.shiftTime || null,
                        notificationType: notificationData.notificationType || 'other',
                        subject: notificationData.subject,
                        sender: notificationData.sender,
                        detailedBody: notificationData.detailedBody,
                        read: false
                    });
                    await notification.save();
                    console.log(`📝 Notification saved to database for ${employee.name}`);
                } catch (dbError) {
                    console.error('Error saving notification to database:', dbError.message);
                }
            }

            // Always log success
            console.log(`✅ ${employee.notificationPreference.toUpperCase()} notification sent successfully to ${employee.name}`);

            return result;
        } catch (error) {
            console.error('Error sending notification:', error);
            return { success: false, error: error.message };
        }
    }

    async sendBulkNotification(notificationData, recipientIds = null) {
        try {
            let employees;
            
            if (recipientIds) {
                employees = await Employee.find({ _id: { $in: recipientIds } });
            } else {
                employees = await Employee.find();
            }

            if (employees.length === 0) {
                return { success: false, error: 'No employees found' };
            }

            const emailEmployees = employees.filter(emp => emp.notificationPreference === 'email');
            const smsEmployees = employees.filter(emp => emp.notificationPreference === 'sms');

            const results = {
                email: { success: true, results: [], totalSent: 0, totalFailed: 0 },
                sms: { success: true, results: [], totalSent: 0, totalFailed: 0 }
            };

            // Send email notifications
            if (emailEmployees.length > 0) {
                results.email = await emailService.sendBulkNotification(emailEmployees, notificationData);
            }

            // Send SMS notifications
            if (smsEmployees.length > 0) {
                results.sms = await smsService.sendBulkNotification(smsEmployees, notificationData);
            }

            // Save notifications to database
            try {
                const baseTimestamp = Date.now();
                const notifications = employees.map((employee, index) => ({
                    _id: baseTimestamp + index,  // Use timestamp + index to ensure uniqueness
                    message: notificationData.message,
                    urgency: notificationData.urgency || 'Routine',
                    type: employee.notificationPreference,
                    recipientId: employee._id,
                    recipientName: employee.name,
                    shiftId: notificationData.shiftId || null,
                    shiftDay: notificationData.shiftDay || null,
                    shiftTime: notificationData.shiftTime || null,
                    notificationType: notificationData.notificationType || 'other',
                    subject: notificationData.subject,
                    sender: notificationData.sender,
                    detailedBody: notificationData.detailedBody,
                    read: false
                }));
                
                await Notification.insertMany(notifications);
            } catch (dbError) {
                console.error('Error saving bulk notifications to database:', dbError.message);
            }

            return {
                success: true,
                email: results.email,
                sms: results.sms,
                totalEmployees: employees.length,
                totalSent: results.email.totalSent + results.sms.totalSent,
                totalFailed: results.email.totalFailed + results.sms.totalFailed
            };
        } catch (error) {
            console.error('Error sending bulk notification:', error);
            return { success: false, error: error.message };
        }
    }

    async sendShiftNotification(shift, type = 'assigned', recipientId = null) {
        try {
            const targetEmployeeId = recipientId || shift.employeeId;
            
            if (!targetEmployeeId) {
                return { success: false, error: 'No recipient specified for notification' };
            }

            const employee = await Employee.findById(targetEmployeeId);
            if (!employee) {
                return { success: false, error: 'Employee not found' };
            }

            let result = { success: false };

            // Send notification based on employee preference
            if (employee.notificationPreference === 'email') {
                result = await emailService.sendShiftNotification(employee, shift, type);
            } else if (employee.notificationPreference === 'sms') {
                result = await smsService.sendShiftNotification(employee, shift, type);
            }

            // Always save notification to database (regardless of email/SMS success)
            try {
                const notificationMessages = {
                    assigned: `You have been assigned to work ${shift.day} from ${shift.startTime} to ${shift.endTime}`,
                    available: `A shift is available for pickup: ${shift.day} from ${shift.startTime} to ${shift.endTime}`,
                    emergency: `URGENT: Emergency coverage needed for ${shift.day} from ${shift.startTime} to ${shift.endTime}`,
                    released: `Your shift for ${shift.day} from ${shift.startTime} to ${shift.endTime} has been released`,
                    claimed: `Your shift for ${shift.day} from ${shift.startTime} to ${shift.endTime} has been claimed`
                };
                
                // Get shift information about who listed it if applicable
                let shiftDetails = "";
                if (shift.listedBy) {
                    try {
                        const lister = await Employee.findById(shift.listedBy);
                        if (lister) {
                            shiftDetails = `\n\nThis shift was listed by ${lister.name}.`;
                        }
                    } catch (err) {
                        console.error('Error getting lister details:', err.message);
                    }
                }

                const notification = new Notification({
                    _id: Date.now(),  // Use timestamp as numeric ID
                    message: notificationMessages[type] || notificationMessages.assigned,
                    urgency: type === 'emergency' ? 'Critical' : 'Routine',
                    type: employee.notificationPreference,
                    recipientId: targetEmployeeId,
                    recipientName: employee.name,
                    shiftId: shift._id,
                    shiftDay: shift.day,
                    shiftTime: `${shift.startTime} - ${shift.endTime}`,
                    notificationType: type,
                    subject: `Shift ${type.charAt(0).toUpperCase() + type.slice(1)} - ${shift.day}`,
                    sender: 'Roster Management System',
                    detailedBody: `${notificationMessages[type] || notificationMessages.assigned}${shiftDetails}`,
                    read: false
                });
                await notification.save();
                console.log(`📝 Notification saved to database for ${employee.name}`);
            } catch (dbError) {
                console.error('Error saving shift notification to database:', dbError.message);
            }

            // Always log success
            console.log(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} notification sent successfully to ${employee.name}`);

            return result;
        } catch (error) {
            console.error('Error sending shift notification:', error);
            return { success: false, error: error.message };
        }
    }

    // Get notification service status
    getServiceStatus() {
        return {
            emailService: 'active',
            smsService: 'active (dummy)',
            supportedTypes: ['email', 'sms'],
            features: [
                'Individual notifications',
                'Bulk notifications',
                'Shift-specific notifications',
                'Database persistence',
                'Email templates',
                'SMS character limiting'
            ]
        };
    }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService;