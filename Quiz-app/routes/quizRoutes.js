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
router.route('/:quizId/question')
    .get(quizController.createOrAddQuestion)  // Hiển thị form
    .post(quizController.createOrAddQuestion); // Xử lý tạo câu hỏi


module.exports = router;