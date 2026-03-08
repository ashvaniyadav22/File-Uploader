const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');
const { Readable } = require('stream');
const upload = require('../config/multer');

// Helper to get GridFS bucket
const getBucket = () => {
  const db = mongoose.connection.db;
  return new GridFSBucket(db, { bucketName: 'uploads' });
};

// ─────────────────────────────────────────────
// POST /api/files/upload  — Upload a single file
// ─────────────────────────────────────────────
router.post('/upload', (req, res) => {
  const uploadSingle = upload.single('file');

  uploadSingle(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File too large. Maximum size is 50MB.',
        });
      }
      return res.status(400).json({ success: false, message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    try {
      const bucket = getBucket();
      const filename = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;

      const uploadStream = bucket.openUploadStream(filename, {
        contentType: req.file.mimetype,
        metadata: {
          originalName: req.file.originalname,
          uploadedBy: req.headers['x-user'] || 'anonymous',
          uploadedAt: new Date(),
        },
      });

      // Convert buffer to readable stream and pipe into GridFS
      const readable = Readable.from(req.file.buffer);
      readable.pipe(uploadStream);

      uploadStream.on('finish', () => {
        return res.status(201).json({
          success: true,
          message: 'File uploaded successfully.',
          file: {
            id: uploadStream.id,
            filename: filename,
            originalName: req.file.originalname,
            contentType: req.file.mimetype,
            size: req.file.size,
            uploadDate: new Date(),
          },
        });
      });

      uploadStream.on('error', (streamErr) => {
        return res.status(500).json({ success: false, message: streamErr.message });
      });

    } catch (uploadErr) {
      return res.status(500).json({ success: false, message: uploadErr.message });
    }
  });
});

// ─────────────────────────────────────────────
// GET /api/files  — List all uploaded files
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const files = await db
      .collection('uploads.files')
      .find()
      .sort({ uploadDate: -1 })
      .toArray();

    if (!files || files.length === 0) {
      return res.status(200).json({ success: true, files: [] });
    }

    const formatted = files.map((f) => ({
      id: f._id,
      filename: f.filename,
      originalName: f.metadata?.originalName || f.filename,
      contentType: f.contentType,
      size: f.length,
      uploadDate: f.uploadDate,
      metadata: f.metadata,
    }));

    res.status(200).json({ success: true, files: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// GET /api/files/:id/info  — Get file metadata
// ─────────────────────────────────────────────
router.get('/:id/info', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid file ID.' });
    }

    const db = mongoose.connection.db;
    const file = await db
      .collection('uploads.files')
      .findOne({ _id: new mongoose.Types.ObjectId(id) });

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }

    res.status(200).json({
      success: true,
      file: {
        id: file._id,
        filename: file.filename,
        originalName: file.metadata?.originalName || file.filename,
        contentType: file.contentType,
        size: file.length,
        uploadDate: file.uploadDate,
        metadata: file.metadata,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// GET /api/files/:id  — Download / stream a file
// ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid file ID.' });
    }

    const bucket = getBucket();
    const objectId = new mongoose.Types.ObjectId(id);

    const db = mongoose.connection.db;
    const file = await db
      .collection('uploads.files')
      .findOne({ _id: objectId });

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }

    res.set('Content-Type', file.contentType);
    res.set('Content-Disposition', `inline; filename="${file.metadata?.originalName || file.filename}"`);
    res.set('Content-Length', file.length);

    const downloadStream = bucket.openDownloadStream(objectId);
    downloadStream.on('error', () => {
      res.status(404).json({ success: false, message: 'Could not stream file.' });
    });
    downloadStream.pipe(res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─────────────────────────────────────────────
// DELETE /api/files/:id  — Delete a file
// ─────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid file ID.' });
    }

    const bucket = getBucket();
    const objectId = new mongoose.Types.ObjectId(id);

    const db = mongoose.connection.db;
    const file = await db
      .collection('uploads.files')
      .findOne({ _id: objectId });

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }

    await bucket.delete(objectId);

    res.status(200).json({
      success: true,
      message: `File '${file.metadata?.originalName || file.filename}' deleted successfully.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
