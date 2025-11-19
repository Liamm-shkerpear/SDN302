const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');

router.get('/', quizController.getAllQuizzes);  
router.post('/', quizController.createQuiz);
router.get('/:quizId', quizController.getQuizById);
router.delete('/:quizId', quizController.deleteQuiz);
router.get('/:quizId/populate', quizController.getQuizWithFilteredQuestions);
router.post('/:quizId/question', quizController.addSingleQuestionToQuiz);
router.post('/:quizId/questions', quizController.addMultipleQuestionsToQuiz);
router.post('/:quizId', quizController.addExistingQuestionToQuiz)
module.exports = router;

// 6838fde6e54d346a40d844db
// 6838fdd6e54d346a40d844d6 //question