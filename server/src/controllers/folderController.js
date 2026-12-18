import { Folder } from '../models/Folder.js';
import { Project } from '../models/Project.js';
import { z } from 'zod';

const folderSchema = z.object({
  name: z.string().min(1, 'Folder name is required').max(100),
  color: z.string().optional().default('#6366f1'),
});

export const listFolders = async (req, res, next) => {
  try {
    const folders = await Folder.find({ owner: req.user._id }).sort({ createdAt: -1 });

    // Count projects in each folder
    const foldersWithCounts = await Promise.all(
      folders.map(async (folder) => {
        const count = await Project.countDocuments({
          owner: req.user._id,
          folderId: folder._id,
        });
        return {
          ...folder.toObject(),
          projectCount: count,
        };
      })
    );

    res.status(200).json({
      success: true,
      folders: foldersWithCounts,
    });
  } catch (err) {
    next(err);
  }
};

export const createFolder = async (req, res, next) => {
  try {
    const validated = folderSchema.parse(req.body);

    const folder = await Folder.create({
      ...validated,
      owner: req.user._id,
    });

    res.status(201).json({
      success: true,
      folder: {
        ...folder.toObject(),
        projectCount: 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: 'Folder not found.',
      });
    }

    // Unassign folder from any projects
    await Project.updateMany(
      { owner: req.user._id, folderId: folder._id },
      { $set: { folderId: null } }
    );

    res.status(200).json({
      success: true,
      message: 'Folder deleted and projects moved to root.',
    });
  } catch (err) {
    next(err);
  }
};
