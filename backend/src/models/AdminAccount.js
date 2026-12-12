/**
 * backend/src/models/AdminAccount.js
 * Persistent MongoDB model for Administrator credentials and email OTP password reset
 */
import mongoose from 'mongoose';

const AdminAccountSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'primary_admin' },
    username: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    resetOtpHash: { type: String, default: null },
    resetOtpExpiresAt: { type: Date, default: null },
    resetOtpAttempts: { type: Number, default: 0 },
    resetLastSentAt: { type: Date, default: null },
    updatedBy: { type: String, default: 'system' }
  },
  { timestamps: true }
);

const AdminAccount = mongoose.models.AdminAccount || mongoose.model('AdminAccount', AdminAccountSchema);

export default AdminAccount;
