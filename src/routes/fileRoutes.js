const express = require('express');
const router = express.Router();
const fileController = require('../controllers/FileController');
const authMiddleware = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

router.use(authMiddleware);

router.post('/upload', upload.single('file'), fileController.upload);
router.get('/list', fileController.list);
router.delete('/delete/:id', fileController.delete);
router.get('/:id', fileController.getById);
router.get('/download/:id', fileController.download);
router.put('/update/:id', upload.single('file'), fileController.update);

module.exports = router;
