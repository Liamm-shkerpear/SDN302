const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const userControler = require('../controllers/userController');
const apointmentController = require('../controllers/AppointmentController');
const { checkAccessToken } = require('../middleware/JWTAction');
router.post('/login', authController.login);
router.get('/users', userControler.getAllUsers);
router.delete('/:userId', checkAccessToken, userControler.deleteUser);
router.post('/register',authController.apiRegister)

router.get('/apointments',apointmentController.getAllApointments)
router.post('/apointments',checkAccessToken,apointmentController.bookAppointment);
router.get('/appointmentsByDate', checkAccessToken, apointmentController.searchAppointmentsByDate);
module.exports = router;
