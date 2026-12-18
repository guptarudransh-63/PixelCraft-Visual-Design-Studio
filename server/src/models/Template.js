import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: true,
      index: true,
      // e.g., 'instagram-post', 'instagram-story', 'youtube-thumbnail', 'poster', 'presentation', 'business-card', 'invitation'
    },
    width: {
      type: Number,
      required: true,
    },
    height: {
      type: Number,
      required: true,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    pages: {
      type: Array,
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

templateSchema.index({ category: 1, isFeatured: -1 });
templateSchema.index({ title: 'text', description: 'text', tags: 'text' });

export const Template = mongoose.model('Template', templateSchema);
