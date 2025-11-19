const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
        title : String,
        description: String,
        question : [{
            type: mongoose.Schema.Types.ObjectId, ref : 'question'
        }]
});
module.exports = mongoose.model('quiz', quizSchema);