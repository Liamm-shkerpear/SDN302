const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');

router.get('/questions', questionController.getAllQuestions);
router.get('/questions/search', questionController.getQuestionsByKeyword);
router.post('/questions', questionController.createQuestion);
router.post('/questions/batch', questionController.createManyQuestions);
router.get('/questions/:questionId', questionController.getQuestionById);
router.put('/questions/:questionId', questionController.updateQuestion);
router.delete('/questions/:questionId', questionController.deleteQuestion);
router.delete('/questions', questionController.deleteAllQuestion);

module.exports = router;
