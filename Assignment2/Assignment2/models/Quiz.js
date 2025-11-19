const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
        title : String,
        description: String,
        question : [{
            type: mongoose.Schema.Types.ObjectId, ref : 'question'
        }]
});
module.exports = mongoose.model('quiz', quizSchema);

// {
//     "title": "Geography Quiz",
//     "description": "Test your knowledge about world capitals and languages."
//   }