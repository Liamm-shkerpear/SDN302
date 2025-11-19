const Question = require('../models/Question');
const Quiz = require('../models/Quiz');

exports.getAllQuestions = async (req, res) => {
    try {
        const questions = await Question.find();
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getQuestionById = async (req, res) => {
    try {
        const questionId = req.params.questionId;
        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({ message: 'Không tìm thấy câu hỏi với ID đã cho' });
        }

        res.json(question);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.createQuestion = async (req, res) => {
    try {
        const newQuestion = await Question.create(req.body);
        res.status(201).json(newQuestion);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.updateQuestion = async (req, res) => {
    try {
        const updated = await Question.findByIdAndUpdate(req.params.questionId, req.body, { new: true });
        if (!updated) {
            return res.status(404).json({ message: 'Question không tìm thấy' });
        }
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteQuestion = async (req, res) => {
    try {
        const questionId = req.params.questionId;

        const quizUsingQuestion = await Quiz.findOne({ question: questionId });

        if (quizUsingQuestion) {
            return res.status(400).json({
                message: `Không thể xoá câu hỏi vì đang được sử dụng trong quiz với ID: ${quizUsingQuestion._id}`
            });
        }

        const result = await Question.findByIdAndDelete(questionId);
        if (!result) {
            return res.status(404).json({ message: 'Question không tìm thấy' });
        }
        res.json({ message: `Đã xoá câu hỏi ID ${questionId} thành công` });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteAllQuestions = async (req, res) => {
    try {
        const allQuestions = await Question.find({}, '_id');
        const allQuestionIds = allQuestions.map(q => q._id);

        await Question.deleteMany({});

        await Quiz.updateMany(
            {},
            { $pull: { question: { $in: allQuestionIds } } }
        );

        res.json({ message: 'Đã xoá toàn bộ câu hỏi và xoá khỏi các quiz liên quan' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};