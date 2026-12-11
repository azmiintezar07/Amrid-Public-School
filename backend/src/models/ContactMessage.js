/**
 * server/models/ContactMessage.js
 * Mongoose model for Contact Us form messages
 */
import mongoose from 'mongoose';

const ContactMessageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    subject: { type: String, default: 'General Inquiry', trim: true },
    message: { type: String, required: true },
    is_read: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'closed'],
      default: 'new'
    },
    date: { type: String, required: true, index: true },
    notification_status: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  {
    timestamps: true
  }
);

const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);

export default ContactMessage;
