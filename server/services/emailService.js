import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

class EmailService {
    constructor() {
        this.transporter = null;
        this.init();
    }

    async init() {
        // Always use simulation mode - no actual email sending
        this.transporter = null;
        console.log('📧 Email service running in simulation mode - all emails will be logged but not sent');
    }

    async sendEmail(options) {
        const {
            to,
            subject,
            text,
            html,
            from = process.env.EMAIL_FROM || 'Roster Management System <noreply@rosterms.com>'
        } = options;

        // Always simulate email delivery
        console.log('📧 [SIMULATED EMAIL]');
        console.log(`From: ${from}`);
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body: ${text || html?.substring(0, 100) + '...' || ''}`);
        console.log('-------------------');
        
        // Always return success for simulated emails
        return {
            success: true,
            messageId: 'simulated-' + Date.now(),
            message: 'Email simulated successfully'
        };
    }

    async sendShiftNotification(employee, shift, type = 'assigned') {
        try {
            if (!employee || employee.notificationPreference !== 'email') {
                return { success: false, message: 'Employee does not have email preference' };
            }

            const templates = {
                assigned: {
                    subject: `Shift Assigned - ${shift.day} (${shift.startTime}-${shift.endTime})`,
                    text: `Dear ${employee.name},\n\nGreat news! You have been assigned to a new shift.\n\n📅 SHIFT DETAILS:\n• Day: ${shift.day}\n• Time: ${shift.startTime} - ${shift.endTime}\n• Status: Confirmed and Assigned\n\n✅ NEXT STEPS:\n• This shift is now in your schedule\n• Please log into the Roster Management System to view full details\n• Contact your supervisor if you have any questions\n\nThank you for your availability and commitment to the team!\n\nBest regards,\nRoster Management Team\n\n---\nThis is an automated message from the Roster Management System.`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                            <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                                <h1 style="margin: 0; font-size: 24px;">📅 Shift Assigned</h1>
                            </div>
                            <div style="background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0;">
                                <p style="font-size: 16px; color: #1e293b;">Dear <strong>${employee.name}</strong>,</p>
                                <p style="color: #059669; font-weight: 600;">Great news! You have been assigned to a new shift.</p>
                                
                                <div style="background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #4f46e5; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">📅 Shift Details</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li><strong>Day:</strong> ${shift.day}</li>
                                        <li><strong>Time:</strong> ${shift.startTime} - ${shift.endTime}</li>
                                        <li><strong>Status:</strong> Confirmed and Assigned</li>
                                    </ul>
                                </div>
                                
                                <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; border-left: 4px solid #0284c7; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">✅ Next Steps</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li>This shift is now in your schedule</li>
                                        <li>Please log into the Roster Management System to view full details</li>
                                        <li>Contact your supervisor if you have any questions</li>
                                    </ul>
                                </div>
                                
                                <p style="color: #1e293b;">Thank you for your availability and commitment to the team!</p>
                                <p style="color: #64748b; font-size: 14px; margin-top: 20px;">Best regards,<br><strong>Roster Management Team</strong></p>
                                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                                <p style="color: #94a3b8; font-size: 12px; text-align: center;">This is an automated message from the Roster Management System.</p>
                            </div>
                        </div>
                    `
                },
                available: {
                    subject: `New Shift Available - ${shift.day} (${shift.startTime}-${shift.endTime})`,
                    text: `Dear ${employee.name},\n\nA new shift is available for pickup!\n\n📅 SHIFT DETAILS:\n• Day: ${shift.day}\n• Time: ${shift.startTime} - ${shift.endTime}\n• Status: Available for Claiming\n\n🚀 QUICK ACTION REQUIRED:\n• Log into the Roster Management System immediately\n• Claim this shift if you're available\n• First come, first served!\n\nDon't miss out on this opportunity!\n\nBest regards,\nRoster Management Team\n\n---\nThis is an automated message from the Roster Management System.`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                            <div style="background: linear-gradient(135deg, #059669 0%, #10b981 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                                <h1 style="margin: 0; font-size: 24px;">🚀 New Shift Available</h1>
                            </div>
                            <div style="background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0;">
                                <p style="font-size: 16px; color: #1e293b;">Dear <strong>${employee.name}</strong>,</p>
                                <p style="color: #dc2626; font-weight: 600;">A new shift is available for pickup!</p>
                                
                                <div style="background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #059669; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">📅 Shift Details</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li><strong>Day:</strong> ${shift.day}</li>
                                        <li><strong>Time:</strong> ${shift.startTime} - ${shift.endTime}</li>
                                        <li><strong>Status:</strong> Available for Claiming</li>
                                    </ul>
                                </div>
                                
                                <div style="background: #fef2f2; padding: 15px; border-radius: 6px; border-left: 4px solid #dc2626; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">🚀 Quick Action Required</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li>Log into the Roster Management System immediately</li>
                                        <li>Claim this shift if you're available</li>
                                        <li>First come, first served!</li>
                                    </ul>
                                </div>
                                
                                <p style="color: #1e293b; font-weight: 600;">Don't miss out on this opportunity!</p>
                                <p style="color: #64748b; font-size: 14px; margin-top: 20px;">Best regards,<br><strong>Roster Management Team</strong></p>
                                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                                <p style="color: #94a3b8; font-size: 12px; text-align: center;">This is an automated message from the Roster Management System.</p>
                            </div>
                        </div>
                    `
                },
                emergency: {
                    subject: `🚨 URGENT: Emergency Shift Coverage - ${shift.day} (${shift.startTime}-${shift.endTime})`,
                    text: `Dear ${employee.name},\n\n🚨 URGENT: Emergency shift coverage is needed!\n\n📅 EMERGENCY SHIFT DETAILS:\n• Day: ${shift.day}\n• Time: ${shift.startTime} - ${shift.endTime}\n• Priority: CRITICAL\n• Status: Immediate Response Required\n\n⚡ IMMEDIATE ACTION REQUIRED:\n• Log into the Roster Management System IMMEDIATELY\n• Respond to this emergency shift request\n• Time is critical - please respond as soon as possible\n\nYour quick response is essential for maintaining our service standards.\n\nThank you for your dedication!\n\nUrgent regards,\nRoster Management Team\n\n---\nThis is an automated EMERGENCY message from the Roster Management System.`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                            <div style="background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                                <h1 style="margin: 0; font-size: 24px;">🚨 URGENT: Emergency Coverage</h1>
                            </div>
                            <div style="background: #fef2f2; padding: 20px; border-radius: 0 0 8px 8px; border: 2px solid #dc2626;">
                                <p style="font-size: 16px; color: #1e293b;">Dear <strong>${employee.name}</strong>,</p>
                                <p style="color: #dc2626; font-weight: 700; font-size: 18px;">🚨 URGENT: Emergency shift coverage is needed!</p>
                                
                                <div style="background: #fee2e2; padding: 15px; border-radius: 6px; border: 2px solid #dc2626; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #7f1d1d;">📅 Emergency Shift Details</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #991b1b;">
                                        <li><strong>Day:</strong> ${shift.day}</li>
                                        <li><strong>Time:</strong> ${shift.startTime} - ${shift.endTime}</li>
                                        <li><strong>Priority:</strong> CRITICAL</li>
                                        <li><strong>Status:</strong> Immediate Response Required</li>
                                    </ul>
                                </div>
                                
                                <div style="background: #fbbf24; color: #92400e; padding: 15px; border-radius: 6px; border: 2px solid #f59e0b; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0;">⚡ Immediate Action Required</h3>
                                    <ul style="margin: 0; padding-left: 20px;">
                                        <li>Log into the Roster Management System IMMEDIATELY</li>
                                        <li>Respond to this emergency shift request</li>
                                        <li>Time is critical - please respond as soon as possible</li>
                                    </ul>
                                </div>
                                
                                <p style="color: #1e293b; font-weight: 600;">Your quick response is essential for maintaining our service standards.</p>
                                <p style="color: #dc2626; font-weight: 600;">Thank you for your dedication!</p>
                                <p style="color: #64748b; font-size: 14px; margin-top: 20px;">Urgent regards,<br><strong>Roster Management Team</strong></p>
                                <hr style="border: none; border-top: 2px solid #dc2626; margin: 20px 0;">
                                <p style="color: #7f1d1d; font-size: 12px; text-align: center; font-weight: 600;">This is an automated EMERGENCY message from the Roster Management System.</p>
                            </div>
                        </div>
                    `
                },
                released: {
                    subject: `Shift Released - ${shift.day} (${shift.startTime}-${shift.endTime})`,
                    text: `Dear ${employee.name},\n\nYour shift has been successfully released and is now available for other team members.\n\n📅 RELEASED SHIFT DETAILS:\n• Day: ${shift.day}\n• Time: ${shift.startTime} - ${shift.endTime}\n• Status: Now Available\n\n✅ CONFIRMATION:\n• You are no longer scheduled for this shift\n• Your availability has been freed up\n• The shift is now in the marketplace for others to claim\n• No further action is required from you\n\nThank you for managing your schedule responsibly!\n\nBest regards,\nRoster Management Team\n\n---\nThis is an automated message from the Roster Management System.`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                            <div style="background: linear-gradient(135deg, #0891b2 0%, #06b6d4 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                                <h1 style="margin: 0; font-size: 24px;">📤 Shift Released</h1>
                            </div>
                            <div style="background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0;">
                                <p style="font-size: 16px; color: #1e293b;">Dear <strong>${employee.name}</strong>,</p>
                                <p style="color: #0891b2; font-weight: 600;">Your shift has been successfully released and is now available for other team members.</p>
                                
                                <div style="background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #0891b2; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">📅 Released Shift Details</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li><strong>Day:</strong> ${shift.day}</li>
                                        <li><strong>Time:</strong> ${shift.startTime} - ${shift.endTime}</li>
                                        <li><strong>Status:</strong> Now Available</li>
                                    </ul>
                                </div>
                                
                                <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; border-left: 4px solid #22c55e; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">✅ Confirmation</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li>You are no longer scheduled for this shift</li>
                                        <li>Your availability has been freed up</li>
                                        <li>The shift is now in the marketplace for others to claim</li>
                                        <li>No further action is required from you</li>
                                    </ul>
                                </div>
                                
                                <p style="color: #1e293b;">Thank you for managing your schedule responsibly!</p>
                                <p style="color: #64748b; font-size: 14px; margin-top: 20px;">Best regards,<br><strong>Roster Management Team</strong></p>
                                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                                <p style="color: #94a3b8; font-size: 12px; text-align: center;">This is an automated message from the Roster Management System.</p>
                            </div>
                        </div>
                    `
                },
                claimed: {
                    subject: `Shift Claimed - ${shift.day} (${shift.startTime}-${shift.endTime})`,
                    text: `Dear ${employee.name},\n\nGreat news! A shift you listed on the marketplace has been claimed.\n\n📅 SHIFT DETAILS:\n• Day: ${shift.day}\n• Time: ${shift.startTime} - ${shift.endTime}\n• Status: Claimed and Reassigned\n\n✅ CONFIRMATION:\n• This shift has been successfully transferred\n• You are no longer responsible for this shift\n• No further action is required from you\n\nThank you for using the shift marketplace. This helps maintain flexible scheduling for the entire team!\n\nBest regards,\nRoster Management Team\n\n---\nThis is an automated message from the Roster Management System.`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                            <div style="background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                                <h1 style="margin: 0; font-size: 24px;">✅ Shift Claimed</h1>
                            </div>
                            <div style="background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0;">
                                <p style="font-size: 16px; color: #1e293b;">Dear <strong>${employee.name}</strong>,</p>
                                <p style="color: #8B5CF6; font-weight: 600;">Great news! A shift you listed on the marketplace has been claimed.</p>
                                
                                <div style="background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #8B5CF6; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">📅 Shift Details</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li><strong>Day:</strong> ${shift.day}</li>
                                        <li><strong>Time:</strong> ${shift.startTime} - ${shift.endTime}</li>
                                        <li><strong>Status:</strong> Claimed and Reassigned</li>
                                    </ul>
                                </div>
                                
                                <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; border-left: 4px solid #22c55e; margin: 20px 0;">
                                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">✅ Confirmation</h3>
                                    <ul style="margin: 0; padding-left: 20px; color: #475569;">
                                        <li>This shift has been successfully transferred</li>
                                        <li>You are no longer responsible for this shift</li>
                                        <li>No further action is required from you</li>
                                    </ul>
                                </div>
                                
                                <p style="color: #1e293b;">Thank you for using the shift marketplace. This helps maintain flexible scheduling for the entire team!</p>
                                <p style="color: #64748b; font-size: 14px; margin-top: 20px;">Best regards,<br><strong>Roster Management Team</strong></p>
                                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                                <p style="color: #94a3b8; font-size: 12px; text-align: center;">This is an automated message from the Roster Management System.</p>
                            </div>
                        </div>
                    `
                }
            };

            const template = templates[type] || templates.assigned;
            
            // Assume employee email is name@company.com for demonstration
            const email = employee.email || `${employee.name.toLowerCase().replace(' ', '.')}@company.com`;
            
            return await this.sendEmail({
                to: email,
                subject: template.subject,
                text: template.text,
                html: template.html
            });
        } catch (error) {
            console.error('Error sending shift notification:', error);
            return { success: false, error: error.message };
        }
    }

    async sendBulkNotification(employees, notification) {
        try {
            const emailEmployees = employees.filter(emp => emp.notificationPreference === 'email');
            const results = [];

            for (const employee of emailEmployees) {
                const email = employee.email || `${employee.name.toLowerCase().replace(' ', '.')}@company.com`;
                
                const result = await this.sendEmail({
                    to: email,
                    subject: notification.subject || 'Notification - Roster Management System',
                    text: notification.detailedBody || notification.message
                });

                results.push({
                    employeeId: employee._id,
                    employeeName: employee.name,
                    ...result
                });
            }

            return {
                success: true,
                results,
                totalSent: results.filter(r => r.success).length,
                totalFailed: results.filter(r => !r.success).length
            };
        } catch (error) {
            console.error('Error sending bulk notification:', error);
            return { success: false, error: error.message };
        }
    }
}

// Create singleton instance
const emailService = new EmailService();

export default emailService;