const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    text: String,
    option : [String],
    keywords: [String],
    correctAnswerIndex: Number
});

module.exports = mongoose.model('question',questionSchema);

