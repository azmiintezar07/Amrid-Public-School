/**
 * server/controllers/submissionController.js
 */
import Enquiry from '../models/Enquiry.js';
import ContactMessage from '../models/ContactMessage.js';
import { getDatabaseStatus } from '../config/db.js';

export async function getSubmissions(req, res) {
  try {
    const dbStatus = getDatabaseStatus();
    if (!dbStatus.isMongoConnected) {
      return res.json({ enquiries: [], messages: [] });
    }

    const [enquiries, messages] = await Promise.all([
      Enquiry.find({}).sort({ date: -1 }).lean(),
      ContactMessage.find({}).sort({ date: -1 }).lean()
    ]);

    res.json({ enquiries, messages });
  } catch (err) {
    console.error('[SUBMISSIONS] Error reading submissions:', err.message);
    res.status(500).json({ success: false, message: 'Error reading submissions.' });
  }
}

export async function updateSubmission(req, res) {
  try {
    const { type, id, status, is_read, follow_up_date } = req.body || {};

    if (!type || !id || (type !== 'enquiry' && type !== 'message')) {
      return res.status(400).json({ success: false, message: 'Invalid parameters.' });
    }

    if (type === 'enquiry') {
      const item = await Enquiry.findOne({ id });
      if (!item) return res.status(404).json({ success: false, message: 'Enquiry not found.' });

      let normalizedStatus = status;
      if (status === 'completed') normalizedStatus = 'converted';

      if (normalizedStatus && item.status !== normalizedStatus) {
        const oldStatus = item.status;
        item.status = normalizedStatus;
        item.history.push({
          action: 'status_change',
          from: oldStatus,
          to: normalizedStatus,
          date: new Date().toISOString(),
          by: req.user?.username || 'Admin'
        });
      }

      if (follow_up_date !== undefined) {
        item.follow_up_date = follow_up_date;
      }

      await item.save();
    } else {
      const item = await ContactMessage.findOne({ id });
      if (!item) return res.status(404).json({ success: false, message: 'Message not found.' });

      if (status) {
        item.status = status;
        item.is_read = status !== 'new';
      } else if (is_read !== undefined) {
        item.is_read = Boolean(is_read);
        if (!is_read && item.status === 'read') {
          item.status = 'new';
        } else if (is_read && item.status === 'new') {
          item.status = 'read';
        }
      }

      await item.save();
    }

    res.json({ success: true, message: 'Submission updated successfully.' });
  } catch (err) {
    console.error('[SUBMISSIONS] Error updating submission:', err.message);
    res.status(500).json({ success: false, message: 'Error updating submission.' });
  }
}

export async function deleteSubmission(req, res) {
  try {
    const { type, id } = req.body || {};
    if (!type || !id || (type !== 'enquiry' && type !== 'message')) {
      return res.status(400).json({ success: false, message: 'Invalid parameters.' });
    }

    if (type === 'enquiry') {
      await Enquiry.deleteOne({ id });
    } else {
      await ContactMessage.deleteOne({ id });
    }

    res.json({ success: true, message: 'Submission deleted successfully.' });
  } catch (err) {
    console.error('[SUBMISSIONS] Error deleting submission:', err.message);
    res.status(500).json({ success: false, message: 'Error deleting submission.' });
  }
}
