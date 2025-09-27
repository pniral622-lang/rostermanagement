import mongoose from 'mongoose';

const shiftSchema = new mongoose.Schema({
    _id: {
        type: Number,
        required: true
    },
    employeeId: {
        type: Number,
        ref: 'Employee',
        default: null
    },
    listedBy: {
        type: Number,
        ref: 'Employee',
        default: null
    },
    day: {
        type: String,
        required: true,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    date: {
        type: Date,
        required: false, // Make it optional for backward compatibility
        default: null
    },
    startTime: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    endTime: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    status: {
        type: String,
        enum: ['Assigned', 'Available', 'Emergency'],
        required: true,
        default: 'Available'
    }
}, {
    timestamps: true,
    collection: 'shifts'
});

// Ensure _id is used instead of auto-generated ObjectId
shiftSchema.set('toJSON', {
    transform: function(doc, ret) {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
    }
});

// Validation for logical shift times
shiftSchema.pre('save', function(next) {
    // Additional validation can be added here
    // For now, we'll allow overnight shifts (e.g., 23:00 to 07:00)
    next();
});

const Shift = mongoose.model('Shift', shiftSchema);

export default Shift;