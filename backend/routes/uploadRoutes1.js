import express from 'express';
import auth from '../middlewares/auth.js';
import upload from '../middlewares/upload.js';
import {
  uploadMedia,
  uploadDefaultMedia,
  getImageKitAuthParams,
  deleteMedia,
  redirectLegacyMedia,
} from '../controllers/uploadController.js';

const uploadRoutes = express.Router();

const handleMulterError = (err, _req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message || 'Invalid file upload' });
  }
  next();
};

// ImageKit auth parameters for optional direct client uploads
uploadRoutes.get('/auth', auth, getImageKitAuthParams);

// Authenticated image upload -> returns ImageKit URL
uploadRoutes.post('/', auth, upload.single('file'), handleMulterError, uploadMedia);

// Default asset upload
uploadRoutes.post('/defaults', upload.single('file'), handleMulterError, uploadDefaultMedia);

// Delete uploaded file by ImageKit fileId
uploadRoutes.delete('/:fileId', auth, deleteMedia);

// Legacy filename redirect routes (maps old filename-only DB entries to ImageKit CDN)
uploadRoutes.get('/profile_pics/:filename', redirectLegacyMedia('profile_pics'));
uploadRoutes.get('/startup_pics/:filename', redirectLegacyMedia('startup_pics'));
uploadRoutes.get('/:filename', redirectLegacyMedia(''));

export default uploadRoutes;
