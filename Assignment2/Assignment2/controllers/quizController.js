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
        res.status(201).json(newQuiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId).populate('question');
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz không tìm thấy' });
        }
        res.json(quiz);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

exports.updateQuiz = async (req, res) => {
    try {
        const updatedQuiz = await Quiz.findByIdAndUpdate(req.params.quizId, req.body, { new: true });
        if (!updatedQuiz) {
            return res.status(404).json({ message: 'Quiz không tìm thấy' });
        }
        res.json(updatedQuiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteQuiz = async (req, res) => {
    try {
        const result = await Quiz.findByIdAndDelete(req.params.quizId);
        if (!result) {
            return res.status(404).json({ message: 'Quiz không tìm thấy' });
        }
        res.json({ message: 'Đã xoá quiz thành công' });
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
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz không tìm thấy' });
        }
        res.json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addSingleQuestionToQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId);
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz không tồn tại' });
        }
        const question = await Question.create(req.body);
        quiz.question.push(question._id);
        await quiz.save();
        res.status(201).json(question);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addMultipleQuestionsToQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId);
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz không tồn tại' });
        }
        const questions = await Question.insertMany(req.body);
        questions.forEach(q => quiz.question.push(q._id));
        await quiz.save();
        res.status(201).json(questions);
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

        res.status(200).json({ message: 'Đã thêm question vào quiz thành công', question });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addExistingQuestionsToQuiz = async (req, res) => {
    try {
        const { questionIds } = req.body;
        const quiz = await Quiz.findById(req.params.quizId);

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz không tồn tại' });
        }

        const addedQuestions = [];
        const skippedQuestions = [];

        for (const questionId of questionIds) {
            const question = await Question.findById(questionId);
            if (!question) {
                skippedQuestions.push({ id: questionId, reason: 'Không tồn tại' });
                continue;
            }

            if (quiz.question.includes(questionId)) {
                skippedQuestions.push({ id: questionId, reason: 'Đã có trong quiz' });
                continue;
            }

            quiz.question.push(questionId);
            addedQuestions.push(questionId);
        }

        await quiz.save();

        res.status(200).json({
            message: 'Cập nhật quiz thành công',
            addedQuestions,
            skippedQuestions
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};