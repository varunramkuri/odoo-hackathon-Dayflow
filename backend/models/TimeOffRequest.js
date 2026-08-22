import mongoose from 'mongoose';

const timeOffRequestSchema = new mongoose.Schema(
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
    timeOffType: {
      type: String,
      enum: ['Paid Time Off', 'Sick Leave', 'Unpaid Leaves'],
      required: true,
    },
    fromDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    toDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    allocationDays: {
      type: Number,
      required: true,
      default: 1,
    },
    attachmentUrl: {
      type: String, // Base64 or uploaded file path
      default: '',
    },
    attachmentName: {
      type: String,
      default: '',
    },
    reason: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    adminRemarks: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('TimeOffRequest', timeOffRequestSchema);
