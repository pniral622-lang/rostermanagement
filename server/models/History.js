import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
    _id: {
        type: Number,
        required: true
    },
    employeeId: {
        type: Number,
        ref: 'Employee',
        required: true
    },
    shiftId: {
        type: Number,
        ref: 'Shift',
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    checkInTime: {
        type: Date,
        required: true
    },
    checkOutTime: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ['Present', 'Late', 'Absent', 'Early Departure', 'On Time'],
        default: 'Present'
    },
    hoursWorked: {
        type: Number,
        default: 0
    },
    notes: {
        type: String,
        trim: true,
        default: ''
    },
    verifiedBy: {
        type: Number,
        ref: 'Employee',
        default: null
    }
}, {
    timestamps: true,
    collection: 'history'
});

// Ensure _id is used instead of auto-generated ObjectId
historySchema.set('toJSON', {
    transform: function(doc, ret) {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
    }
});

// Calculate hours worked before saving
historySchema.pre('save', function(next) {
    if (this.checkInTime && this.checkOutTime) {
        const diffMs = this.checkOutTime - this.checkInTime;
        this.hoursWorked = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100; // Round to 2 decimal places
        
        // Auto-determine status based on timing
        if (!this.status || this.status === 'Present') {
            const shift = this.shiftId; // This would need shift data to compare
            // Status determination logic can be enhanced with shift timing comparison
            this.status = 'Present';
        }
    }
    next();
});

// Index for efficient queries
historySchema.index({ employeeId: 1, date: 1 });
historySchema.index({ shiftId: 1 });
historySchema.index({ date: 1, status: 1 });

const History = mongoose.model('History', historySchema);

export default History;