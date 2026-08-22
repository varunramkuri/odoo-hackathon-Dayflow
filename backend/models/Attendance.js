import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    checkInTime: {
      type: Date,
      default: null,
    },
    checkOutTime: {
      type: Date,
      default: null,
    },
    workHours: {
      type: Number, // in hours, e.g. 8.5
      default: 0,
    },
    extraHours: {
      type: Number, // in hours beyond 8h standard
      default: 0,
    },
    breaks: [
      {
        startTime: Date,
        endTime: Date,
        durationMinutes: Number,
      },
    ],
    status: {
      type: String,
      enum: ['present', 'absent', 'half_day', 'on_leave'],
      default: 'present',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure 1 attendance record per employee per day
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
