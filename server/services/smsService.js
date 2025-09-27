import dotenv from 'dotenv';

dotenv.config();

class SMSService {
    constructor() {
        this.provider = process.env.SMS_PROVIDER || 'dummy';
        this.apiKey = process.env.SMS_API_KEY || 'dummy_api_key';
        this.fromNumber = process.env.SMS_FROM || '+1234567890';
        this.sentMessages = []; // Store sent messages for dummy provider
        
        console.log('📱 SMS Service initialized (Dummy Provider)');
    }

    async sendSMS(options) {
        const {
            to,
            message,
            from = this.fromNumber
        } = options;

        // Simulate SMS sending with dummy provider
        const smsData = {
            id: 'sms_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            to,
            from,
            message,
            status: 'sent',
            timestamp: new Date(),
            provider: this.provider,
            cost: 0.05 // Dummy cost per SMS
        };

        // Store the message in memory (dummy storage)
        this.sentMessages.push(smsData);

        // Log the SMS (since it's dummy)
        console.log('📱 [DUMMY SMS SENT]');
        console.log(`To: ${to}`);
        console.log(`From: ${from}`);
        console.log(`Message: ${message}`);
        console.log(`SMS ID: ${smsData.id}`);
        console.log('-------------------');

        // Always return success for the frontend to work properly
        return {
            success: true,
            messageId: smsData.id,
            status: 'sent',
            message: 'SMS sent successfully (dummy)',
            cost: smsData.cost
        };
    }

    async sendShiftNotification(employee, shift, type = 'assigned') {
        try {
            if (!employee || employee.notificationPreference !== 'sms') {
                return { success: false, message: 'Employee does not have SMS preference' };
            }

            const templates = {
                assigned: `✅ SHIFT ASSIGNED: Hi ${employee.name}! You've been assigned to work ${shift.day} from ${shift.startTime}-${shift.endTime}. Check Roster System for details. Thanks!`,
                available: `🚀 SHIFT AVAILABLE: Hi ${employee.name}! New shift available: ${shift.day} ${shift.startTime}-${shift.endTime}. Login now to claim it before others do!`,
                emergency: `🚨 URGENT: ${employee.name}, EMERGENCY coverage needed for ${shift.day} ${shift.startTime}-${shift.endTime}. Please respond IMMEDIATELY! Critical.`,
                released: `📤 SHIFT RELEASED: Hi ${employee.name}, your ${shift.day} ${shift.startTime}-${shift.endTime} shift has been released and is now available for others.`,
                claimed: `🎉 SHIFT CLAIMED: Hi ${employee.name}, your ${shift.day} ${shift.startTime}-${shift.endTime} shift has been claimed. You're no longer scheduled for this time.`
            };

            const message = templates[type] || templates.assigned;
            
            // Ensure SMS doesn't exceed 160 characters
            const truncatedMessage = message.length > 160 ? message.substring(0, 157) + '...' : message;
            
            // Assume employee phone is based on ID for demonstration
            const phoneNumber = employee.phone || `+1555${employee._id.toString().padStart(7, '0')}`;
            
            return await this.sendSMS({
                to: phoneNumber,
                message: truncatedMessage
            });
        } catch (error) {
            console.error('Error sending shift SMS notification:', error);
            return { success: false, error: error.message };
        }
    }

    async sendBulkNotification(employees, notification) {
        try {
            const smsEmployees = employees.filter(emp => emp.notificationPreference === 'sms');
            const results = [];

            for (const employee of smsEmployees) {
                const phoneNumber = employee.phone || `+1555${employee._id.toString().padStart(7, '0')}`;
                
                // Truncate message for SMS (160 character limit)
                const message = (notification.message || '').substring(0, 160);
                
                const result = await this.sendSMS({
                    to: phoneNumber,
                    message
                });

                results.push({
                    employeeId: employee._id,
                    employeeName: employee.name,
                    phone: phoneNumber,
                    ...result
                });

                // Add small delay to simulate rate limiting
                await new Promise(resolve => setTimeout(resolve, 50));
            }

            return {
                success: true,
                results,
                totalSent: results.filter(r => r.success).length,
                totalFailed: results.filter(r => !r.success).length,
                totalCost: results.filter(r => r.success).reduce((sum, r) => sum + (r.cost || 0), 0)
            };
        } catch (error) {
            console.error('Error sending bulk SMS notification:', error);
            return { success: false, error: error.message };
        }
    }

    // Dummy method to get SMS status
    async getSMSStatus(messageId) {
        const message = this.sentMessages.find(msg => msg.id === messageId);
        if (!message) {
            return { success: false, error: 'Message not found' };
        }

        // Simulate delivery status updates
        const statuses = ['sent', 'delivered', 'failed'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        return {
            success: true,
            messageId,
            status: randomStatus,
            timestamp: message.timestamp,
            deliveredAt: randomStatus === 'delivered' ? new Date() : null
        };
    }

    // Get all sent messages (for debugging/admin purposes)
    getAllSentMessages() {
        return {
            success: true,
            messages: this.sentMessages,
            totalCount: this.sentMessages.length,
            totalCost: this.sentMessages.reduce((sum, msg) => sum + (msg.cost || 0), 0)
        };
    }

    // Clear sent messages (for testing)
    clearSentMessages() {
        this.sentMessages = [];
        console.log('📱 SMS message history cleared');
        return { success: true, message: 'SMS history cleared' };
    }
}

// Create singleton instance
const smsService = new SMSService();

export default smsService;