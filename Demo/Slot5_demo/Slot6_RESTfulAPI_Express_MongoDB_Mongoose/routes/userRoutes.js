const express = require('express');
const {
    getUserById,
    getUsers,
    updateUser,
    deleteUser,
    createUser
} = require('../controllers/userController');

const router = express.Router();

router.route('/users')
    .get(getUsers)
    .post(createUser);

router.route('/users/:id')
    .get(getUserById)
    .put(updateUser)
    .delete(deleteUser);

module.exports = router;