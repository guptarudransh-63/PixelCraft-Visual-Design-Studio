import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Asset } from '../models/Asset.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadAsset = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded.',
      });
    }

    const { originalname, filename, mimetype, size } = req.file;

    // Build URL accessible from client
    const assetUrl = `/uploads/${filename}`;

    const asset = await Asset.create({
      owner: req.user._id,
      originalName: originalname,
      fileName: filename,
      mimeType: mimetype,
      size,
      url: assetUrl,
    });

    res.status(201).json({
      success: true,
      asset,
    });
  } catch (err) {
    next(err);
  }
};

export const listAssets = async (req, res, next) => {
  try {
    const assets = await Asset.find({ owner: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: assets.length,
      assets,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteAsset = async (req, res, next) => {
  try {
    const asset = await Asset.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Asset not found.',
      });
    }

    // Try deleting physical file
    const filePath = path.resolve(__dirname, '../../uploads', asset.fileName);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        console.warn(`Could not delete physical file ${filePath}: ${e.message}`);
      }
    }

    await Asset.findByIdAndDelete(asset._id);

    res.status(200).json({
      success: true,
      message: 'Asset deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};
