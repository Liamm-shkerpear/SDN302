const Question = require('../models/question');
const Quiz = require('../models/quiz');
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
        const question = await Question.findById(req.params.questionId);
        res.json(question); 
    } catch (error) {
        res.status(404).json({ message: 'Question not found'});
    }
}

exports.createQuestion = async (req, res) => {
    try {
        const newQuestion = await Question.create(req.body);
        res.json(newQuestion);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.updateQuestion = async (req, res) => {
    try {
        const updated = await Question.findByIdAndUpdate(req.params.questionId, req.body, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteQuestion = async (req, res) => {
    try {
        // Xóa Id question khỏi các quiz đang chứa nó
        await Quiz.updateMany(
            { questions: req.params.questionId },
            { $pull: { questions: req.params.questionId } }
        ); 
        await Question.findByIdAndDelete(req.params.questionId);
        res.json({ message: `Deleted question id ${req.params.questionId} successfully` });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};