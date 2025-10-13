import mongoose from 'mongoose';

export const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/roster_management';
        
        const conn = await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log(`MongoDB Connected: ${conn.connection.host}`);
        
        // Initialize default data if database is empty
        await initializeDefaultData();
        
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
};

const initializeDefaultData = async () => {
    try {
        const Employee = (await import('../models/Employee.js')).default;
        const Shift = (await import('../models/Shift.js')).default;
        const Notification = (await import('../models/Notification.js')).default;

        // Check if employees exist
        const employeeCount = await Employee.countDocuments();
        if (employeeCount === 0) {
            console.log('Initializing default employees...');
            const defaultEmployees = [
                { 
                    _id: 1, 
                    name: 'Alice Johnson', 
                    position: 'Senior Nurse', 
                    email: 'alice@company.com',
                    password: 'password123',
                    role: 'user',
                    notificationPreference: 'email' 
                },
                { 
                    _id: 2, 
                    name: 'Bob Williams', 
                    position: 'Junior Nurse', 
                    email: 'bob@company.com',
                    password: 'password123',
                    role: 'user',
                    notificationPreference: 'sms' 
                },
                { 
                    _id: 3, 
                    name: 'Charlie Brown', 
                    position: 'Ward Clerk', 
                    email: 'charlie@company.com',
                    password: 'password123',
                    role: 'user',
                    notificationPreference: 'email' 
                },
                { 
                    _id: 4, 
                    name: 'Diana Prince', 
                    position: 'Senior Nurse', 
                    email: 'diana@company.com',
                    password: 'password123',
                    role: 'user',
                    notificationPreference: 'sms' 
                },
                { 
                    _id: 5, 
                    name: 'Ethan Hunt', 
                    position: 'Junior Nurse', 
                    email: 'ethan@company.com',
                    password: 'password123',
                    role: 'user',
                    notificationPreference: 'email' 
                },
                // Admin user
                { 
                    _id: 6, 
                    name: 'Admin User', 
                    position: 'System Administrator', 
                    email: 'admin@company.com',
                    password: 'admin123',
                    role: 'admin',
                    notificationPreference: 'email' 
                }
            ];
            
            await Employee.insertMany(defaultEmployees);
            console.log('Created default users including 1 admin user (admin@company.com / admin123)');
        }

        // Check if shifts exist
        const shiftCount = await Shift.countDocuments();
        if (shiftCount === 0) {
            console.log('Initializing default shifts...');
            const defaultShifts = [
                // Monday
                { _id: 1, employeeId: 1, day: 'Monday', startTime: '07:00', endTime: '15:00', status: 'Assigned' },
                { _id: 2, employeeId: 2, day: 'Monday', startTime: '15:00', endTime: '23:00', status: 'Assigned' },
                { _id: 3, employeeId: null, day: 'Monday', startTime: '23:00', endTime: '07:00', status: 'Available' },
                // Tuesday
                { _id: 4, employeeId: 4, day: 'Tuesday', startTime: '07:00', endTime: '15:00', status: 'Assigned' },
                { _id: 5, employeeId: 5, day: 'Tuesday', startTime: '15:00', endTime: '23:00', status: 'Assigned' },
                { _id: 6, employeeId: 1, day: 'Tuesday', startTime: '23:00', endTime: '07:00', status: 'Assigned' },
                // Wednesday
                { _id: 7, employeeId: 2, day: 'Wednesday', startTime: '07:00', endTime: '15:00', status: 'Assigned' },
                { _id: 8, employeeId: 3, day: 'Wednesday', startTime: '09:00', endTime: '17:00', status: 'Assigned' },
                { _id: 9, employeeId: 4, day: 'Wednesday', startTime: '15:00', endTime: '23:00', status: 'Assigned' },
                // Thursday
                { _id: 10, employeeId: 5, day: 'Thursday', startTime: '07:00', endTime: '15:00', status: 'Assigned' },
                { _id: 11, employeeId: 1, day: 'Thursday', startTime: '15:00', endTime: '23:00', status: 'Assigned' },
                { _id: 12, employeeId: null, day: 'Thursday', startTime: '23:00', endTime: '07:00', status: 'Emergency' },
                // Friday
                { _id: 13, employeeId: 3, day: 'Friday', startTime: '09:00', endTime: '17:00', status: 'Assigned' },
                { _id: 14, employeeId: 4, day: 'Friday', startTime: '15:00', endTime: '23:00', status: 'Assigned' },
                { _id: 15, employeeId: 2, day: 'Friday', startTime: '23:00', endTime: '07:00', status: 'Assigned' },
            ];
            await Shift.insertMany(defaultShifts);
        }

        // Check if notifications exist
        const notificationCount = await Notification.countDocuments();
        if (notificationCount === 0) {
            console.log('Initializing default notifications...');
            const defaultNotifications = [
                {
                    _id: 1,
                    message: "Welcome to the Roster Management System! You can manage your shifts here.",
                    urgency: 'Routine',
                    type: 'email',
                    read: false,
                    recipientId: 1,
                    subject: "Welcome to Roster Management System",
                    sender: "HR Department <hr@company.com>",
                    detailedBody: "Dear Team Member,\n\nWelcome to the Roster Management System! We're excited to have you on board.\n\nThis system will help you:\n• View and manage your assigned shifts\n• Pick up available shifts from the marketplace\n• Receive important notifications about schedule changes\n• Update your notification preferences\n\nTo get started:\n1. Check your current shifts in the Dashboard\n2. Browse available shifts in the Marketplace\n3. Review the Weekly Roster for the complete schedule\n\nIf you have any questions, please don't hesitate to reach out to the HR department.\n\nBest regards,\nHR Team"
                }
            ];
            await Notification.insertMany(defaultNotifications);
        }

        console.log('Default data initialization completed.');
    } catch (error) {
        console.error('Error initializing default data:', error);
    }
};