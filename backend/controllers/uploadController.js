import Media from '../models/Media.js';
import {
  getImageKit,
  getImageKitEndpoint,
  isImageKitConfigured,
} from '../config/imagekit.js';

const ALLOWED_FOLDERS = new Set(['profile_pics', 'startup_pics', 'uploads']);

const resolveFolder = (rawFolder) => {
  const cleaned = String(rawFolder || '')
    .trim()
    .replace(/^\/+|\/+$/g, '');
  return ALLOWED_FOLDERS.has(cleaned) ? cleaned : 'uploads';
};

const sanitizeFileName = (name) => {
  const base = String(name || 'image').replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${Date.now()}-${base}`;
};

export const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const folder = resolveFolder(req.query.folder || req.body?.folder);
    const imagekit = getImageKit();

    const result = await imagekit.upload({
      file: req.file.buffer,
      fileName: sanitizeFileName(req.file.originalname),
      folder: `/${folder}`,
      useUniqueFileName: true,
    });

    // Save upload metadata for tracking without blocking response if metadata write fails
    Media.create({
      filename: result.name,
      url: result.url,
      thumbnailUrl: result.thumbnailUrl || result.url,
      fileId: result.fileId,
      folder,
      contentType: req.file.mimetype,
      size: req.file.size,
      userId: req.user?.id || req.user?._id,
    }).catch((err) => console.error('Media metadata save error:', err.message));

    return res.status(201).json({
      url: result.url,
      thumbnailUrl: result.thumbnailUrl || result.url,
      fileId: result.fileId,
      filename: result.name,
      folder,
      message: 'File uploaded successfully',
    });
  } catch (err) {
    console.error('ImageKit upload error:', err);
    return res.status(500).json({
      message: err.message || 'Image upload failed',
    });
  }
};

export const uploadDefaultMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const folder = resolveFolder(req.query.folder || req.body?.folder);
    const imagekit = getImageKit();

    const result = await imagekit.upload({
      file: req.file.buffer,
      fileName: String(req.file.originalname || 'default.jpg').replace(/[^a-zA-Z0-9._-]/g, '_'),
      folder: `/${folder}`,
      useUniqueFileName: false,
    });

    return res.status(201).json({
      url: result.url,
      thumbnailUrl: result.thumbnailUrl || result.url,
      fileId: result.fileId,
      filename: result.name,
      folder,
      message: 'Default file uploaded successfully',
    });
  } catch (err) {
    console.error('ImageKit default upload error:', err);
    return res.status(500).json({
      message: err.message || 'Image upload failed',
    });
  }
};

export const getImageKitAuthParams = (req, res) => {
  try {
    const imagekit = getImageKit();
    const authParams = imagekit.getAuthenticationParameters();
    return res.status(200).json({
      ...authParams,
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      urlEndpoint: getImageKitEndpoint(),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const deleteMedia = async (req, res) => {
  try {
    const { fileId } = req.params;
    if (!fileId) {
      return res.status(400).json({ message: 'fileId is required' });
    }
    const imagekit = getImageKit();
    await imagekit.deleteFile(fileId);
    await Media.findOneAndDelete({ fileId }).catch(() => {});
    return res.status(200).json({ message: 'File deleted successfully' });
  } catch (err) {
    console.error('ImageKit delete error:', err);
    return res.status(500).json({ message: err.message || 'Failed to delete file' });
  }
};

// Legacy redirect helper for records that still hold a plain filename instead of a full ImageKit URL
export const redirectLegacyMedia = (folder) => (req, res) => {
  const filename = req.params.filename;
  if (!filename) {
    return res.status(404).json({ message: 'File not found' });
  }
  if (!isImageKitConfigured()) {
    return res.status(404).json({ message: 'ImageKit endpoint is not configured' });
  }
  const endpoint = getImageKitEndpoint();
  const safePath = folder ? `${folder}/${encodeURIComponent(filename)}` : encodeURIComponent(filename);
  return res.redirect(302, `${endpoint}/${safePath}`);
};
