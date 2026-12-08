const express = require('express');
const { sendNotification, saveFcmToken, getAdminNotifications, deleteAdminNotification } = require('../controller/notification');
const router = express.Router();

// POST route for sending push notifications
router.post('/send', sendNotification);
router.post('/save', saveFcmToken);

// Admin panel notifications
router.get('/admin', getAdminNotifications);
router.delete('/admin/:id', deleteAdminNotification);

module.exports = router;
