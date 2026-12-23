const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { requireAuth } = require('../middleware/auth');

router.get('/conversation/:partnerId', requireAuth, chatController.getConversation);
router.post('/send', requireAuth, chatController.sendMessage);

module.exports = router;
