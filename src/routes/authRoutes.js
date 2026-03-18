const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/signup', authController.signup);
router.post('/signin', authController.signin);
router.post('/signin/new_token', authController.newToken);
router.get('/info', authMiddleware, authController.info);
router.get('/logout', authMiddleware, authController.logout);

module.exports = router;
