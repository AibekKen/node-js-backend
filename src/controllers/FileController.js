const File = require('../models/File');
const path = require('path');
const fs = require('fs');

exports.upload = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const { originalname, mimetype, size, path: filePath } = req.file;
  const extension = path.extname(originalname);

  try {
    const fileId = await File.create(originalname, extension, mimetype, size, filePath);
    res.status(201).json({ id: fileId, message: 'File uploaded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.list = async (req, res) => {
  const list_size = parseInt(req.query.list_size) || 10;
  const page = parseInt(req.query.page) || 1;
  const offset = (page - 1) * list_size;

  try {
    const files = await File.list(list_size, offset);
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }
    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.download = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }
    res.download(file.path, file.name);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    await File.delete(req.params.id);
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.update = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded for update' });
  }

  try {
    const oldFile = await File.findById(req.params.id);
    if (!oldFile) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({ message: 'File not found' });
    }

    // Удаляем старый файл
    if (fs.existsSync(oldFile.path)) {
      fs.unlinkSync(oldFile.path);
    }

    const { originalname, mimetype, size, path: filePath } = req.file;
    const extension = path.extname(originalname);

    await File.update(req.params.id, originalname, extension, mimetype, size, filePath);
    res.json({ message: 'File updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
