/**
 * server/models/SiteContent.js
 * Mongoose model for website CMS content (school info, leadership, faculty, gallery, notices, events, hostel, contact)
 */
import mongoose from 'mongoose';

const SiteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'site_content'
    },
    school_info: { type: mongoose.Schema.Types.Mixed, default: {} },
    director_info: { type: mongoose.Schema.Types.Mixed, default: {} },
    principal_info: { type: mongoose.Schema.Types.Mixed, default: {} },
    hero_section: { type: mongoose.Schema.Types.Mixed, default: {} },
    hero_carousel: { type: [mongoose.Schema.Types.Mixed], default: [] },
    social_media: { type: mongoose.Schema.Types.Mixed, default: {} },
    contact_settings: { type: mongoose.Schema.Types.Mixed, default: {} },
    facilities: { type: [mongoose.Schema.Types.Mixed], default: [] },
    faculty_staff: { type: [mongoose.Schema.Types.Mixed], default: [] },
    hostel_info: { type: mongoose.Schema.Types.Mixed, default: {} },
    notices: { type: [mongoose.Schema.Types.Mixed], default: [] },
    events: { type: [mongoose.Schema.Types.Mixed], default: [] },
    gallery: { type: [mongoose.Schema.Types.Mixed], default: [] },
    gallery_categories: { type: [String], default: ['campus', 'classroom', 'hostel', 'events'] }
  },
  {
    timestamps: true,
    strict: false
  }
);

const SiteContent = mongoose.models.SiteContent || mongoose.model('SiteContent', SiteContentSchema);

export default SiteContent;
