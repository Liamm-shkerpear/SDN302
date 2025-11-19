const Question = require('../models/Question');

exports.getAllQuestions = async (req, res) => {
    try {
        const questions = await Question.find();
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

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
        await Question.findByIdAndDelete(req.params.questionId);
        res.json({ message: `Deleted question id ${req.params.questionId} successfully` });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};