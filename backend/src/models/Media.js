/**
 * server/models/Media.js
 * Mongoose model for Cloudinary-hosted media assets
 */
import mongoose from 'mongoose';

const MediaSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    originalName: { type: String, default: '' },
    url: { type: String, required: true },
    resourceType: { type: String, default: 'image' },
    format: { type: String, default: '' },
    size: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    folder: { type: String, default: 'AMRID_PUBLIC_SCHOOL' },
    date: { type: String, required: true }
  },
  {
    timestamps: true
  }
);

const Media = mongoose.models.Media || mongoose.model('Media', MediaSchema);

export default Media;
