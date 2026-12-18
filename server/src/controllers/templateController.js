import { Template } from '../models/Template.js';
import { Project } from '../models/Project.js';
import { v4 as uuidv4 } from 'uuid';

export const listTemplates = async (req, res, next) => {
  try {
    const { category, search, featured } = req.query;
    const query = {};

    if (category && category !== 'all') {
      query.category = category;
    }
    if (featured === 'true') {
      query.isFeatured = true;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const templates = await Template.find(query).sort({ isFeatured: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      total: templates.length,
      templates,
    });
  } catch (err) {
    next(err);
  }
};

export const getTemplateById = async (req, res, next) => {
  try {
    const template = await Template.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found.',
      });
    }

    res.status(200).json({
      success: true,
      template,
    });
  } catch (err) {
    next(err);
  }
};

export const useTemplate = async (req, res, next) => {
  try {
    const template = await Template.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found.',
      });
    }

    // Map template pages into editable pages with fresh page IDs
    const pages = (template.pages || []).map((page, index) => ({
      id: `page-${uuidv4().slice(0, 8)}`,
      name: page.name || `Page ${index + 1}`,
      background: page.background || { type: 'color', value: '#ffffff', opacity: 1 },
      canvasJSON: page.canvasJSON || { version: '5.3.0', objects: [] },
      order: index,
    }));

    const newProject = await Project.create({
      title: `${template.title} Design`,
      owner: req.user._id,
      width: template.width,
      height: template.height,
      category: template.category,
      pages,
      thumbnail: template.thumbnail || '',
      tags: template.tags || [],
      version: 1,
    });

    res.status(201).json({
      success: true,
      project: newProject,
    });
  } catch (err) {
    next(err);
  }
};
