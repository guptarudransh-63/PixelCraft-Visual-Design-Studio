import { Project } from '../models/Project.js';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const createProjectSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1080),
  unit: z.enum(['px', 'in', 'cm', 'mm']).default('px'),
  category: z.string().default('instagram-post'),
  pages: z.array(z.any()).optional(),
  thumbnail: z.string().optional(),
});

export const listProjects = async (req, res, next) => {
  try {
    const { search, category, isFavorite, folderId, sort = '-updatedAt', page = 1, limit = 20 } = req.query;

    const query = { owner: req.user._id };

    if (category) query.category = category;
    if (isFavorite === 'true') query.isFavorite = true;
    if (folderId) query.folderId = folderId;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Project.countDocuments(query);
    const projects = await Project.find(query)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .select('title width height unit category thumbnail isFavorite folderId updatedAt createdAt version');

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      projects,
    });
  } catch (err) {
    next(err);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you do not have permission to access it.',
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (err) {
    next(err);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const validated = createProjectSchema.parse(req.body);

    const initialPages = validated.pages && validated.pages.length > 0
      ? validated.pages
      : [
          {
            id: `page-${uuidv4().slice(0, 8)}`,
            name: 'Page 1',
            background: { type: 'color', value: '#ffffff', opacity: 1 },
            canvasJSON: { version: '5.3.0', objects: [] },
            order: 0,
          },
        ];

    const project = await Project.create({
      ...validated,
      pages: initialPages,
      owner: req.user._id,
      version: 1,
    });

    res.status(201).json({
      success: true,
      project,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const { title, width, height, pages, thumbnail, isFavorite, folderId, expectedVersion } = req.body;

    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you do not have permission to access it.',
      });
    }

    // Optimistic concurrency check if expectedVersion provided
    if (expectedVersion !== undefined && project.version !== expectedVersion) {
      return res.status(409).json({
        success: false,
        message: 'Conflict: This project has been updated in another session.',
        currentVersion: project.version,
      });
    }

    if (title !== undefined) project.title = title;
    if (width !== undefined) project.width = width;
    if (height !== undefined) project.height = height;
    if (pages !== undefined) {
      project.pages = pages;
      project.markModified('pages');
    }
    if (thumbnail !== undefined) project.thumbnail = thumbnail;
    if (isFavorite !== undefined) project.isFavorite = isFavorite;
    if (folderId !== undefined) project.folderId = folderId;

    project.version += 1;
    await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you do not have permission to delete it.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

export const duplicateProject = async (req, res, next) => {
  try {
    const original = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!original) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    const duplicateData = original.toObject();
    delete duplicateData._id;
    delete duplicateData.createdAt;
    delete duplicateData.updatedAt;

    duplicateData.title = `${original.title} (Copy)`;
    duplicateData.version = 1;
    duplicateData.owner = req.user._id;

    // Generate fresh page IDs
    duplicateData.pages = duplicateData.pages.map((p) => ({
      ...p,
      id: `page-${uuidv4().slice(0, 8)}`,
    }));

    const copy = await Project.create(duplicateData);

    res.status(201).json({
      success: true,
      project: copy,
    });
  } catch (err) {
    next(err);
  }
};

export const toggleFavorite = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    project.isFavorite = !project.isFavorite;
    await project.save();

    res.status(200).json({
      success: true,
      isFavorite: project.isFavorite,
    });
  } catch (err) {
    next(err);
  }
};
