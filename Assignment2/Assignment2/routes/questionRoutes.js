const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');

router.get('/', questionController.getAllQuestions);
router.get('/:questionId', questionController.getQuestionById);
router.post('/', questionController.createQuestion);
router.put('/:questionId', questionController.updateQuestion);
router.delete('/:questionId', questionController.deleteQuestion);
router.delete('/', questionController.deleteAllQuestions);

module.exports = router;