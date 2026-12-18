import mongoose from 'mongoose';

const pageSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      default: 'Page 1',
    },
    background: {
      type: {
        type: String,
        enum: ['color', 'gradient', 'image', 'transparent'],
        default: 'color',
      },
      value: {
        type: String,
        default: '#ffffff',
      },
      opacity: {
        type: Number,
        default: 1,
      },
    },
    canvasJSON: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({ version: '5.3.0', objects: [] }),
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 200,
      default: 'Untitled Design',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    width: {
      type: Number,
      required: true,
      default: 1080,
    },
    height: {
      type: Number,
      required: true,
      default: 1080,
    },
    unit: {
      type: String,
      enum: ['px', 'in', 'cm', 'mm'],
      default: 'px',
    },
    category: {
      type: String,
      default: 'instagram-post',
    },
    pages: {
      type: [pageSchema],
      default: () => [
        {
          id: 'page-1',
          name: 'Page 1',
          background: { type: 'color', value: '#ffffff', opacity: 1 },
          canvasJSON: { version: '5.3.0', objects: [] },
          order: 0,
        },
      ],
    },
    thumbnail: {
      type: String,
      default: '',
    },
    version: {
      type: Number,
      default: 1,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes for searching and sorting
projectSchema.index({ owner: 1, updatedAt: -1 });
projectSchema.index({ owner: 1, isFavorite: 1 });
projectSchema.index({ owner: 1, folderId: 1 });
projectSchema.index({ title: 'text', tags: 'text' });

export const Project = mongoose.model('Project', projectSchema);
