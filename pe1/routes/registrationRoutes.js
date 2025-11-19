const express = require('express');
const router = express.Router();
const regCtrl = require('../controllers/registrationController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, requireRole('student'), regCtrl.registerEvent);
router.delete('/:registrationId', verifyToken, requireRole('student'), regCtrl.unregisterEvent);
router.get('/listRegistrations', verifyToken, requireRole('admin'), regCtrl.listRegistrations);
router.get('/getRegistrationsByDate', verifyToken, requireRole('admin'), regCtrl.getRegistrationsByDate);

module.exports = router;