import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
    _id: {
        type: Number,
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    position: {
        type: String,
        required: true,
        trim: true
    },
    notificationPreference: {
        type: String,
        enum: ['email', 'sms'],
        required: true,
        default: 'email'
    }
}, {
    timestamps: true,
    collection: 'employees'
});

// Ensure _id is used instead of auto-generated ObjectId
employeeSchema.set('toJSON', {
    transform: function(doc, ret) {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
    }
});

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;