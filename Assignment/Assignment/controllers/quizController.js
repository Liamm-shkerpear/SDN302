const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

exports.getAllQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find().populate('question');
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createQuiz = async (req, res) => {
    try {
        const newQuiz = await Quiz.create(req.body);
        res.json(newQuiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId).populate('question');
        res.json(quiz);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

exports.deleteQuiz = async (req, res) => {
    try {
        await Quiz.findByIdAndDelete(req.params.quizId);
        res.json({ message: 'Đã xoá quiz' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getQuizWithFilteredQuestions = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId).populate({
            path: 'question',
            match: { keywords: 'capital' }
        });
        res.json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addSingleQuestionToQuiz = async (req, res) => {
    try {
        const question = await Question.create(req.body);
        const quiz = await Quiz.findById(req.params.quizId);
        quiz.question.push(question._id);
        await quiz.save();
        res.json(question);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addMultipleQuestionsToQuiz = async (req, res) => {
    try {
        const questions = await Question.insertMany(req.body);
        const quiz = await Quiz.findById(req.params.quizId);
        questions.forEach(q => quiz.question.push(q._id));
        await quiz.save();
        res.json(questions);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addExistingQuestionToQuiz = async (req, res) => {
    try {
        const { questionId } = req.body;
        const quiz = await Quiz.findById(req.params.quizId);

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz không tồn tại' });
        }

        const question = await Question.findById(questionId);
        if (!question) {
            return res.status(404).json({ message: 'Question không tồn tại' });
        }

        if (quiz.question.includes(questionId)) {
            return res.status(400).json({ message: 'Question đã có trong quiz' });
        }

        quiz.question.push(questionId);
        await quiz.save();

        res.json({ message: 'Đã thêm question vào quiz thành công', question });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};