const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    text: String,
    option : [String],
    keywords: [String],
    correctAnswerIndex: Number
});

module.exports = mongoose.model('question',questionSchema);

// {
//     "text": "What is the largest continent?",
//     "option": ["Africa", "Asia", "Europe", "America"],
//     "keywords": ["continent", "largest"],
//     "correctAnswerIndex": 1
//   }


// [
//     {
//       "text": "What is the capital of Japan?",
//       "option": ["Beijing", "Tokyo", "Seoul", "Bangkok"],
//       "keywords": ["capital", "Japan"],
//       "correctAnswerIndex": 1
//     },
//     {
//       "text": "Which language is used in Brazil?",
//       "option": ["Spanish", "Portuguese", "French", "English"],
//       "keywords": ["language", "Brazil"],
//       "correctAnswerIndex": 1
//     }
//   ]