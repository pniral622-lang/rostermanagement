import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    _id: {
        type: Number,  // Explicitly use Number for _id
        required: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    urgency: {
        type: String,
        enum: ['Routine', 'Critical'],
        required: true,
        default: 'Routine'
    },
    type: {
        type: String,
        enum: ['email', 'sms'],
        required: true,
        default: 'email'
    },
    read: {
        type: Boolean,
        default: false
    },
    recipientId: {
        type: Number,
        ref: 'Employee',
        default: null // null means broadcast to all users
    },
    recipientName: {
        type: String,
        trim: true
    },
    // Shift-related fields
    shiftId: {
        type: Number,
        ref: 'Shift',
        default: null
    },
    shiftDay: {
        type: String,
        trim: true
    },
    shiftTime: {
        type: String,
        trim: true
    },
    notificationType: {
        type: String,
        enum: ['assigned', 'available', 'emergency', 'released', 'claimed', 'other'],
        default: 'other'
    },
    // Email-specific fields
    subject: {
        type: String,
        trim: true
    },
    sender: {
        type: String,
        trim: true
    },
    detailedBody: {
        type: String
    },
    attachments: [{
        type: String
    }]
}, {
    timestamps: true,
    collection: 'notifications'
});

// Ensure _id is used instead of auto-generated ObjectId
notificationSchema.set('toJSON', {
    transform: function(doc, ret) {
        ret.id = ret._id;
        ret.timestamp = ret.createdAt || ret.updatedAt;
        delete ret.__v;
        return ret;
    }
});

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;