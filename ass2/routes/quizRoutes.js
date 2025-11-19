const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');

router.get('/quizzes', quizController.getAllQuizzes);
router.get('/quizzes/:quizId', quizController.getQuizById);
router.post('/quizzes', quizController.createQuiz);
router.post('/quizzes/:quizId/question', quizController.addQuestionToQuiz);
router.post('/quizzes/:quizId/questions', quizController.addManyQuestionsToQuiz);
router.put('/quizzes/:quizId', quizController.updateQuiz);
router.delete('/quizzes/:quizId', quizController.deleteQuiz);
router.delete('/quizzes', quizController.deleteAllQuizzes);

module.exports = router;
