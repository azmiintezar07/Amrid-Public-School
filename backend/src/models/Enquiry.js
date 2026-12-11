/**
 * server/models/Enquiry.js
 * Mongoose model for Admission Enquiries & CRM follow-ups
 */
import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    author: { type: String, default: 'Admin' },
    date: { type: String, required: true }
  },
  { _id: false }
);

const HistoryEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    status: String,
    from: String,
    to: String,
    note: String,
    date_set: mongoose.Schema.Types.Mixed,
    by: String,
    date: { type: String, required: true }
  },
  { _id: false }
);

const EnquirySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    parent_name: { type: String, required: true, trim: true },
    student_name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, index: true },
    email: { type: String, default: '', trim: true },
    class_apply: { type: String, required: true },
    admission_type: { type: String, default: 'Day Scholar' },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'follow-up', 'converted', 'closed'],
      default: 'new',
      index: true
    },
    date: { type: String, required: true, index: true },
    follow_up_date: { type: String, default: null },
    notes: { type: [NoteSchema], default: [] },
    history: { type: [HistoryEntrySchema], default: [] },
    notification_status: { type: mongoose.Schema.Types.Mixed, default: {} },
    notification_history: { type: [mongoose.Schema.Types.Mixed], default: [] }
  },
  {
    timestamps: true
  }
);

const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);

export default Enquiry;
